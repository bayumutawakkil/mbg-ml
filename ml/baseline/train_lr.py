# ==============================================================================
# BASELINE MODEL: TF-IDF + Logistic Regression
# Untuk perbandingan dengan model Pure FastText + BiLSTM
# ==============================================================================

import argparse
import json
import os
import pickle
import sys
from dataclasses import dataclass

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
)
from sklearn.utils.class_weight import compute_class_weight

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) if '__file__' in globals() else os.getcwd()
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from ml.text_preprocessing import ID_TO_LABEL, LABEL_MAPPING, clean_text

ARTIFACTS_DIR = os.path.join(BASE_DIR, 'artifacts')
os.makedirs(ARTIFACTS_DIR, exist_ok=True)


@dataclass(frozen=True)
class Config:
    labeled_dataset_path: str = os.path.join(BASE_DIR, 'sentimen mbg dataset', 'dataset_labeled.csv')
    artifacts_dir: str = ARTIFACTS_DIR
    tfidf_lr_model_path: str = os.path.join(ARTIFACTS_DIR, 'tfidf_lr_model.pkl')
    tfidf_vectorizer_path: str = os.path.join(ARTIFACTS_DIR, 'tfidf_vectorizer.pkl')
    baseline_metrics_path: str = os.path.join(ARTIFACTS_DIR, 'baseline_metrics.json')
    lr_cm_path: str = os.path.join(ARTIFACTS_DIR, 'lr_confusion_matrix.png')
    comparison_plot_path: str = os.path.join(ARTIFACTS_DIR, 'baseline_comparison.png')

    tfidf_max_features: int = 30000
    tfidf_ngram_range: tuple = (1, 2)
    tfidf_min_df: int = 2
    tfidf_max_df: float = 0.95
    test_size: float = 0.2
    val_size: float = 0.1
    random_state: int = 42


CFG = Config()


def load_labeled_dataset(dataset_path: str = CFG.labeled_dataset_path) -> pd.DataFrame:
    if not os.path.exists(dataset_path):
        raise FileNotFoundError(
            f"File dataset berlabel tidak ditemukan di: {dataset_path}\n"
            "Jalankan tahap pelabelan terlebih dahulu: `python ml/label_dataset.py`"
        )

    print("=" * 70)
    print("LOAD DATASET BERLABEL UNTUK BASELINE MODEL: TF-IDF + LOGISTIC REGRESSION")
    print("=" * 70)
    print(f"Sumber dataset: {dataset_path}")

    df = pd.read_csv(dataset_path)

    if 'comment_asli' not in df.columns:
        for alt in ('comment', 'komentar', 'text', 'teks'):
            if alt in df.columns:
                df['comment_asli'] = df[alt]
                break

    if 'sentiment_label' not in df.columns:
        for alt in ('sentimen', 'sentiment', 'label_sentimen'):
            if alt in df.columns:
                df['sentiment_label'] = df[alt]
                break

    df = df.dropna(subset=['comment_asli', 'sentiment_label']).copy()
    df['sentiment_label'] = df['sentiment_label'].astype(str).str.strip().str.capitalize()
    df = df[df['sentiment_label'].isin(LABEL_MAPPING)].copy()

    df['text_bersih'] = df['comment_asli'].apply(clean_text)
    df = df[df['text_bersih'] != ''].copy()
    df = df.drop_duplicates(subset=['text_bersih']).reset_index(drop=True)

    df['label'] = df['sentiment_label'].map(LABEL_MAPPING).astype(int)

    print(f"Total data unik valid: {len(df)} baris")
    print("\nDistribusi Kelas Sentimen:")
    print(df['sentiment_label'].value_counts())
    return df


def prepare_tfidf_data(df: pd.DataFrame, cfg: Config = CFG):
    print("\n" + "=" * 70)
    print("TF-IDF VECTORIZATION & DATA SPLIT")
    print("=" * 70)

    X_text = df['text_bersih'].to_numpy(dtype=object)
    y = df['label'].to_numpy(dtype=np.int64)

    X_train_text, X_temp_text, y_train, y_temp = train_test_split(
        X_text, y, test_size=cfg.test_size + cfg.val_size, random_state=cfg.random_state, stratify=y
    )
    val_ratio = cfg.val_size / (cfg.test_size + cfg.val_size)
    X_val_text, X_test_text, y_val, y_test = train_test_split(
        X_temp_text, y_temp, test_size=val_ratio, random_state=cfg.random_state, stratify=y_temp
    )

    print(f"Data Latih (Train)  : {len(X_train_text)} baris")
    print(f"Data Validasi (Val) : {len(X_val_text)} baris")
    print(f"Data Uji (Test)     : {len(X_test_text)} baris")

    # Load existing vectorizer or create new
    if os.path.exists(cfg.tfidf_vectorizer_path):
        with open(cfg.tfidf_vectorizer_path, 'rb') as f:
            vectorizer = pickle.load(f)
        print(f"Menggunakan TF-IDF Vectorizer existing: {len(vectorizer.vocabulary_)} vocabulary")
    else:
        vectorizer = TfidfVectorizer(
            max_features=cfg.tfidf_max_features,
            ngram_range=cfg.tfidf_ngram_range,
            min_df=cfg.tfidf_min_df,
            max_df=cfg.tfidf_max_df,
            sublinear_tf=True,
        )
        vectorizer.fit(X_train_text)
        with open(cfg.tfidf_vectorizer_path, 'wb') as f:
            pickle.dump(vectorizer, f)
        print(f"TF-IDF Vectorizer baru dibuat dan disimpan: {len(vectorizer.vocabulary_)} vocabulary")

    X_train = vectorizer.transform(X_train_text)
    X_val = vectorizer.transform(X_val_text)
    X_test = vectorizer.transform(X_test_text)

    print(f"X_train shape: {X_train.shape}")
    print(f"X_val shape: {X_val.shape}")
    print(f"X_test shape: {X_test.shape}")

    weights_arr = compute_class_weight('balanced', classes=np.unique(y_train), y=y_train)
    class_weights = {i: float(w) for i, w in enumerate(weights_arr)}
    print(f"Class weights: {class_weights}")

    return {
        'X_train': X_train, 'y_train': y_train,
        'X_val': X_val, 'y_val': y_val,
        'X_test': X_test, 'y_test': y_test,
        'X_test_text': X_test_text,
        'vectorizer': vectorizer,
        'class_weights': class_weights
    }


def train_logistic_regression(data_bundle: dict, cfg: Config = CFG):
    print("\n" + "=" * 70)
    print("TRAINING TF-IDF + LOGISTIC REGRESSION")
    print("=" * 70)

    lr = LogisticRegression(
        C=1.0,
        class_weight=data_bundle['class_weights'],
        max_iter=1000,
        random_state=cfg.random_state,
        solver='lbfgs',
    )
    lr.fit(data_bundle['X_train'], data_bundle['y_train'])

    y_val_pred = lr.predict(data_bundle['X_val'])
    val_acc = accuracy_score(data_bundle['y_val'], y_val_pred)
    print(f"Validation Accuracy: {val_acc:.4f}")

    y_test_pred = lr.predict(data_bundle['X_test'])
    test_acc = accuracy_score(data_bundle['y_test'], y_test_pred)
    print(f"Test Accuracy: {test_acc:.4f}")

    target_names = ['Negatif', 'Netral', 'Positif']
    print("\n--- CLASSIFICATION REPORT (TEST SET) ---")
    print(classification_report(data_bundle['y_test'], y_test_pred, target_names=target_names, digits=4))

    with open(cfg.tfidf_lr_model_path, 'wb') as f:
        pickle.dump(lr, f)
    print(f"Logistic Regression Model disimpan di: {cfg.tfidf_lr_model_path}")

    return lr, y_test_pred, test_acc


def save_confusion_matrix(y_true, y_pred, model_name: str, save_path: str, cfg: Config = CFG):
    conf_matrix = confusion_matrix(y_true, y_pred)
    plt.figure(figsize=(8, 6))
    sns.heatmap(
        conf_matrix, annot=True, fmt='d', cmap='Blues',
        xticklabels=['Negatif', 'Netral', 'Positif'],
        yticklabels=['Negatif', 'Netral', 'Positif']
    )
    plt.title(f'Confusion Matrix - {model_name}')
    plt.xlabel('Prediksi Model')
    plt.ylabel('Label Aktual (True Label)')
    plt.tight_layout()
    plt.savefig(save_path, dpi=150)
    plt.close()
    print(f"Confusion Matrix disimpan di: {save_path}")


def load_existing_metrics(cfg: Config = CFG) -> dict:
    """Load existing baseline metrics if available."""
    if os.path.exists(cfg.baseline_metrics_path):
        with open(cfg.baseline_metrics_path, 'r', encoding='utf-8') as f:
            return json.load(f)
    return {}


def save_baseline_metrics(lr_report: dict, lr_acc: float, cfg: Config = CFG):
    existing = load_existing_metrics(cfg)
    
    metrics = {
        'tfidf_logistic_regression': {
            'test_accuracy': round(lr_acc, 4),
            'classification_report': lr_report,
        },
    }
    
    # Preserve existing SVM metrics if present
    if 'tfidf_svm' in existing:
        metrics['tfidf_svm'] = existing['tfidf_svm']
    
    # Update comparison
    svm_acc = existing.get('tfidf_svm', {}).get('test_accuracy', 0.0)
    bilstm_acc = existing.get('comparison', {}).get('fasttext_bilstm_test_accuracy', 0.8234)
    
    metrics['comparison'] = {
        'tfidf_svm_test_accuracy': round(svm_acc, 4),
        'tfidf_lr_test_accuracy': round(lr_acc, 4),
        'fasttext_bilstm_test_accuracy': round(bilstm_acc, 4),
        'best_baseline': 'TF-IDF + SVM' if svm_acc >= lr_acc else 'TF-IDF + Logistic Regression',
    }
    
    with open(cfg.baseline_metrics_path, 'w', encoding='utf-8') as f:
        json.dump(metrics, f, indent=2, ensure_ascii=False)
    print(f"Baseline metrics disimpan di: {cfg.baseline_metrics_path}")


def save_comparison_chart(cfg: Config = CFG):
    existing = load_existing_metrics(cfg)
    svm_acc = existing.get('tfidf_svm', {}).get('test_accuracy', 0)
    lr_acc = existing.get('tfidf_logistic_regression', {}).get('test_accuracy', 0)
    bilstm_acc = existing.get('comparison', {}).get('fasttext_bilstm_test_accuracy', 0.8234)
    
    if svm_acc == 0 and lr_acc == 0:
        return
        
    models = []
    accuracies = []
    colors = []
    
    if svm_acc > 0:
        models.append('TF-IDF + SVM')
        accuracies.append(svm_acc)
        colors.append('#3b82f6')
    if lr_acc > 0:
        models.append('TF-IDF + Logistic Regression')
        accuracies.append(lr_acc)
        colors.append('#10b981')
    if bilstm_acc > 0:
        models.append('Pure FastText + BiLSTM')
        accuracies.append(bilstm_acc)
        colors.append('#f59e0b')

    plt.figure(figsize=(10, 6))
    bars = plt.bar(models, accuracies, color=colors, edgecolor='white', linewidth=1.5)
    plt.title('Perbandingan Test Accuracy: Baseline Models vs BiLSTM', fontsize=14, fontweight='bold')
    plt.ylabel('Test Accuracy', fontsize=12)
    plt.ylim(0, 1.0)

    for bar, acc in zip(bars, accuracies):
        plt.text(bar.get_x() + bar.get_width()/2., bar.get_height() + 0.01,
                 f'{acc:.2%}', ha='center', va='bottom', fontsize=12, fontweight='bold')

    plt.tight_layout()
    plt.savefig(cfg.comparison_plot_path, dpi=150)
    plt.close()
    print(f"Comparison chart disimpan di: {cfg.comparison_plot_path}")


def main():
    df = load_labeled_dataset()
    data_bundle = prepare_tfidf_data(df)

    lr_model, lr_y_pred, lr_acc = train_logistic_regression(data_bundle)
    save_confusion_matrix(data_bundle['y_test'], lr_y_pred, 'TF-IDF + Logistic Regression', CFG.lr_cm_path)

    lr_report = classification_report(data_bundle['y_test'], lr_y_pred, target_names=['Negatif', 'Netral', 'Positif'], output_dict=True)
    save_baseline_metrics(lr_report, lr_acc)
    save_comparison_chart()

    print("\n" + "=" * 70)
    print("TF-IDF + LOGISTIC REGRESSION SELESAI")
    print("=" * 70)
    print(f"Test Accuracy: {lr_acc:.2%}")
    print("=" * 70)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Training Baseline Model: TF-IDF + Logistic Regression")
    parser.add_argument(
        '--dataset',
        default=CFG.labeled_dataset_path,
        help=f"Path CSV dataset berlabel (default: {CFG.labeled_dataset_path})"
    )
    args = parser.parse_args()
    main()