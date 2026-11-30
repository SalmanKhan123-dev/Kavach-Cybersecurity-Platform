import sys
import json
import random
from collections import defaultdict
from pathlib import Path

# Add project root to path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from ML.tokenizer import BilingualSubwordTokenizer
from ML.model import KavachNet1M

BASE_DIR = Path(__file__).resolve().parent
WEIGHTS_DIR = BASE_DIR / "weights"
WEIGHTS_DIR.mkdir(exist_ok=True)


class CyberDataset(Dataset):
    def __init__(self, samples, tokenizer, max_len=64):
        self.samples = samples
        self.tokenizer = tokenizer
        self.max_len = max_len

    def __len__(self):
        return len(self.samples)

    def __getitem__(self, idx):
        item = self.samples[idx]
        ids, mask = self.tokenizer.encode(item["text"], max_length=self.max_len)
        return {
            "input_ids": torch.tensor(ids, dtype=torch.long),
            "attention_mask": torch.tensor(mask, dtype=torch.long),
            "label": torch.tensor(item["label"], dtype=torch.long),
            "risk": torch.tensor(item["risk"], dtype=torch.float32),
        }


def stratified_split(samples, val_ratio=0.15, seed=42):
    rng = random.Random(seed)
    by_label = defaultdict(list)
    for s in samples:
        by_label[s["label"]].append(s)

    train_samples = []
    val_samples = []
    for label, group in by_label.items():
        items = list(group)
        rng.shuffle(items)
        val_count = max(1, int(round(len(items) * val_ratio))) if len(items) > 2 else 0
        val_samples.extend(items[:val_count])
        train_samples.extend(items[val_count:])
    return train_samples, val_samples


def compute_macro_f1(y_true, y_pred, num_classes):
    f1_sum = 0.0
    active_classes = 0
    for c in range(num_classes):
        tp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == c and yp == c)
        fp = sum(1 for yt, yp in zip(y_true, y_pred) if yt != c and yp == c)
        fn = sum(1 for yt, yp in zip(y_true, y_pred) if yt == c and yp != c)
        if tp + fp + fn == 0:
            continue
        active_classes += 1
        prec = tp / (tp + fp) if (tp + fp) > 0 else 0.0
        rec = tp / (tp + fn) if (tp + fn) > 0 else 0.0
        f1 = (2 * prec * rec / (prec + rec)) if (prec + rec) > 0 else 0.0
        f1_sum += f1
    return f1_sum / max(active_classes, 1)


def prepare_data():
    dataset_path = BASE_DIR.parent / "dataset" / "unified_cyber_dataset.json"
    with open(dataset_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    intents = data.get("intents", [])
    tag_to_id = {item["tag"]: idx for idx, item in enumerate(intents)}
    id_to_tag = {idx: item["tag"] for idx, item in enumerate(intents)}

    corpus = []
    samples = []

    for item in intents:
        tag = item["tag"]
        label = tag_to_id[tag]
        risk = item.get("default_risk", 0.3)

        for p in item.get("patterns_en", []):
            if p.strip():
                corpus.append(p)
                samples.append({"text": p, "label": label, "risk": risk, "lang": "en"})

        for p in item.get("patterns_hi", []):
            if p.strip():
                corpus.append(p)
                samples.append({"text": p, "label": label, "risk": risk, "lang": "hi"})

        for resp in item.get("responses_en", []):
            if resp.strip():
                corpus.append(resp)
        for resp in item.get("responses_hi", []):
            if resp.strip():
                corpus.append(resp)

    TAG_MERGES = {
        "kavach_phishing": "phishing_basics",
        "kavach_passwords": "password_security",
        "kavach_social_engineering": "social_engineering",
        "kavach_public_wifi": "public_wifi",
    }

    for cat in data.get("kavach_assessments", []):
        cat_tag = f"kavach_{cat['id'].replace('-', '_')}"
        target_tag = TAG_MERGES.get(cat_tag, cat_tag)
        label = tag_to_id.get(target_tag)
        if label is None:
            continue
        for q in cat.get("questions", []):
            q_en = q["question"]["en"]
            q_hi = q["question"]["hi"]
            corpus.extend([q_en, q_hi])
            samples.append({"text": q_en, "label": label, "risk": 0.5, "lang": "en"})
            samples.append({"text": q_hi, "label": label, "risk": 0.5, "lang": "hi"})

    with open(WEIGHTS_DIR / "tag_map.json", "w", encoding="utf-8") as f:
        json.dump({"tag_to_id": tag_to_id, "id_to_tag": id_to_tag}, f, indent=2)

    return corpus, samples, len(tag_to_id)


def evaluate_model(model, dataloader, num_classes, device):
    model.eval()
    all_preds = []
    all_labels = []
    with torch.no_grad():
        for batch in dataloader:
            input_ids = batch["input_ids"].to(device)
            attention_mask = batch["attention_mask"].to(device)
            labels = batch["label"].to(device)
            outputs = model(input_ids, attention_mask)
            preds = outputs["logits"].argmax(dim=-1)
            all_preds.extend(preds.cpu().tolist())
            all_labels.extend(labels.cpu().tolist())
    correct = sum(p == y for p, y in zip(all_preds, all_labels))
    acc = (correct / max(len(all_labels), 1)) * 100.0
    macro_f1 = compute_macro_f1(all_labels, all_preds, num_classes)
    return acc, macro_f1


def train_epoch(model, dataloader, optimizer, ce_loss_fn, mse_loss_fn, device):
    model.train()
    total_loss = 0.0
    correct = 0
    total = 0

    for batch in dataloader:
        input_ids = batch["input_ids"].to(device)
        attention_mask = batch["attention_mask"].to(device)
        labels = batch["label"].to(device)
        risks = batch["risk"].to(device)

        optimizer.zero_grad()
        outputs = model(input_ids, attention_mask)

        loss_intent = ce_loss_fn(outputs["logits"], labels)
        loss_risk = mse_loss_fn(outputs["risk_score"], risks)
        loss = loss_intent + 0.5 * loss_risk

        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        optimizer.step()

        total_loss += loss.item() * len(labels)
        preds = outputs["logits"].argmax(dim=-1)
        correct += (preds == labels).sum().item()
        total += len(labels)

    return total_loss / max(total, 1), (correct / max(total, 1)) * 100.0


def train_model(epochs=25, batch_size=32, lr=2e-3):
    print("Step 1: Preparing dataset and training tokenizer...", flush=True)
    corpus, samples, num_classes = prepare_data()
    print(f"Total training corpus entries: {len(corpus)}", flush=True)
    print(f"Total labeled training samples: {len(samples)}", flush=True)

    tokenizer = BilingualSubwordTokenizer(vocab_size=4096)
    tokenizer.train_from_corpus(corpus)
    tokenizer.save(WEIGHTS_DIR / "vocab.json")

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    ce_loss_fn = nn.CrossEntropyLoss()
    mse_loss_fn = nn.MSELoss()

    train_samples, val_samples = stratified_split(samples, val_ratio=0.15, seed=42)
    print(f"\nStep 2a: Stratified validation split ({len(train_samples)} train / {len(val_samples)} val)...", flush=True)
    val_model = KavachNet1M(vocab_size=4096, embed_dim=128, hidden_dim=128, num_classes=num_classes).to(device)
    val_opt = torch.optim.AdamW(val_model.parameters(), lr=lr, weight_decay=1e-4)
    tr_loader = DataLoader(CyberDataset(train_samples, tokenizer), batch_size=batch_size, shuffle=True)
    va_loader = DataLoader(CyberDataset(val_samples, tokenizer), batch_size=batch_size, shuffle=False)

    val_epochs = min(epochs, 18)
    for epoch in range(1, val_epochs + 1):
        _, tr_acc = train_epoch(val_model, tr_loader, val_opt, ce_loss_fn, mse_loss_fn, device)
        if epoch == val_epochs:
            val_acc, val_f1 = evaluate_model(val_model, va_loader, num_classes, device)
            print(f"Validation Benchmark -> Train Acc: {tr_acc:.2f}% | Val Acc: {val_acc:.2f}% | Val Macro-F1: {val_f1:.4f}", flush=True)

    print("\nStep 2b: Training production KavachNet1M on full corpus...", flush=True)
    model = KavachNet1M(vocab_size=4096, embed_dim=128, hidden_dim=128, num_classes=num_classes).to(device)
    total_params, _ = model.count_parameters()
    print(f"Target Model Parameters: {total_params:,} on {device}", flush=True)

    full_loader = DataLoader(CyberDataset(samples, tokenizer, max_len=64), batch_size=batch_size, shuffle=True)
    optimizer = torch.optim.AdamW(model.parameters(), lr=lr, weight_decay=1e-4)

    for epoch in range(1, epochs + 1):
        avg_loss, acc = train_epoch(model, full_loader, optimizer, ce_loss_fn, mse_loss_fn, device)
        if epoch % 5 == 0 or epoch == epochs:
            print(f"Epoch [{epoch:02d}/{epochs:02d}] - Loss: {avg_loss:.4f} - Intent Accuracy: {acc:.2f}%", flush=True)

    print("\nStep 3: Computing canonical semantic embeddings...", flush=True)
    model.eval()
    with torch.no_grad():
        canonical_embeddings = {}
        for sample in samples:
            tag_id = sample["label"]
            ids, mask = tokenizer.encode(sample["text"], max_length=64)
            ids_t = torch.tensor([ids], dtype=torch.long).to(device)
            mask_t = torch.tensor([mask], dtype=torch.long).to(device)
            out = model(ids_t, mask_t)
            emb = out["embedding"].cpu().squeeze(0).tolist()
            canonical_embeddings.setdefault(tag_id, []).append(
                {"text": sample["text"], "vector": emb, "lang": sample["lang"]}
            )

    torch.save(model.state_dict(), WEIGHTS_DIR / "kavach_net_1m.pt")
    with open(WEIGHTS_DIR / "embeddings.json", "w", encoding="utf-8") as f:
        json.dump(canonical_embeddings, f)

    print(f"\nTraining Complete! Weights saved to {WEIGHTS_DIR / 'kavach_net_1m.pt'}", flush=True)
    return model


if __name__ == "__main__":
    train_model(epochs=25, batch_size=32, lr=2e-3)
