# Dashboard Analisis Sentimen Opini Publik Program Makan Bergizi Gratis (MBG)

Proyek Tugas Besar **Machine Learning** (Kelompok 14) untuk menganalisis dan memvisualisasikan sentimen opini publik terhadap **Program Makan Bergizi Gratis (MBG)** menggunakan metode **Pure FastText Subword Embedding + Bidirectional LSTM (BiLSTM)**.

---

## 📁 Struktur Folder Project

```text
TB ML/
├── .venv/                         # Virtual environment Python 3.11 (di-ignore Git)
├── backend/                       # Server Backend REST API (FastAPI)
│   ├── __init__.py
│   └── app.py                     # Entry point FastAPI + penyaji frontend React build
├── frontend/                      # Antarmuka Web Modern (React + Vite + Tailwind CSS v4)
│   ├── src/                       # Komponen dashboard & API client
│   ├── package.json
│   └── vite.config.js             # Dev proxy /api -> http://127.0.0.1:8000
├── ml/                            # Pipeline Pembuatan Model Machine Learning (Terpisah)
│   ├── __init__.py
│   ├── text_preprocessing.py      # Utilitas pembersihan teks netral & syntactic negation binding
│   ├── label_dataset.py           # Tahap 1: Deduplikasi & pelabelan dataset -> dataset_labeled.csv
│   └── script.py                  # Tahap 2: Training murni Pure FastText + BiLSTM & ekspor DB
├── artifacts/                     # Output model terlatih, database aktif, dan visualisasi evaluasi
│   ├── model_sentimen_mbg.keras   # Model utama Pure FastText + BiLSTM (Test Accuracy: 82.34%)
│   ├── tokenizer.pkl              # Tokenizer Keras (di-fit hanya pada X_train)
│   ├── model_metrics.json         # Metrik evaluasi (Classification Report, Confusion Matrix, History)
│   ├── dashboard_mbg.db           # Database SQLite aktif berisi 11.202 komentar unik + prediksi
│   ├── comments_dashboard.csv     # Ekspor CSV hasil prediksi seluruh komentar
│   ├── confusion_matrix.png       # Visualisasi Confusion Matrix pada Test Set
│   └── training_history.png       # Grafik kurva Akurasi & Loss (Training vs Validation)
├── kamus/                         # Kamus Leksikon Bahasa Indonesia (khusus tahap pelabelan)
│   ├── positive.txt               # 1.117 kata positif murni
│   ├── negative.txt               # 2.521 kata negatif murni
│   └── update_kamus.py            # Script pembersihan & pengayaan kamus leksikon
├── sentimen mbg dataset/          # Dataset mentah & hasil pelabelan terpisah
│   ├── MBG_sentiment_analysis.csv # Dataset 1 (11.375 baris)
│   ├── komentar-mbg.csv           # Dataset 2 (15.000 baris)
│   └── dataset_labeled.csv        # Dataset unik berlabel (11.202 baris) siap dilatih
├── docs/                          # Dokumentasi internal & laporan (diabaikan di .gitignore)
├── Dashboard Sentimen MBG.html    # Fallback dashboard HTML statis
├── requirements.txt               # Daftar library Python yang digunakan
├── .gitignore                     # Aturan pengabaian file Git
├── CONTEXT.md                     # Konteks lengkap project
└── README.md                      # Dokumentasi penggunaan project
```

---

## 🛠 Tech Stack

| Layer          | Teknologi                                    |
|----------------|----------------------------------------------|
| **ML Pipeline** | Python 3.11, TensorFlow CPU 2.21.0, Keras 3.15.1, Gensim 4.4.0 (FastText), Scikit-learn 1.9.1, Pandas 3.1.1 |
| **Backend**    | FastAPI 0.163.1, Uvicorn 0.54.0, SQLite      |
| **Frontend**   | React 19, Vite 6, Tailwind CSS v4, Recharts, Lucide React |

---

## 🚀 Cara Menjalankan Project

### Prasyarat
- **Python 3.11** (direkomendasikan)
- **Node.js 18+** dan **npm**
- **Git** (opsional)

---

### 1. Setup Virtual Environment & Install Dependencies Python

```powershell
# Buat virtual environment
python -m venv .venv

# Aktifkan virtual environment
.venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

---

### 2. Install Dependencies Frontend & Build

```powershell
cd frontend
npm install
npm run build
cd ..
```

> **Catatan:** `npm run build` akan menghasilkan folder `frontend/dist/` yang disajikan oleh FastAPI di mode produksi.

---

### 3. Menjalankan Server Dashboard Web (Mode Produksi - 1 Server)

Pastikan virtual environment aktif, lalu:

```powershell
.venv\Scripts\python.exe backend\app.py
```

Server akan berjalan di **http://127.0.0.1:8000**

Akses:
- **Dashboard Sentimen MBG**: http://127.0.0.1:8000
- **Dokumentasi Swagger API**: http://127.0.0.1:8000/docs
- **Health Check**: http://127.0.0.1:8000/api/health

---

### 4. Mode Development Frontend (Hot Reload React + Vite)

**Terminal 1** - Jalankan Backend FastAPI:
```powershell
.venv\Scripts\python.exe backend\app.py
```

**Terminal 2** - Jalankan Frontend Dev Server:
```powershell
cd frontend
npm run dev
```

Buka `http://localhost:5173` (request `/api/*` otomatis diteruskan ke FastAPI via proxy Vite).

---

### 5. Menjalankan Ulang Pipeline Pelabelan & Pelatihan Model (`ml/`)

> **Peringatan:** Ini akan menimpa file di `artifacts/` dan `sentimen mbg dataset/dataset_labeled.csv`.

**Tahap 1 — Pelabelan Dataset:**
```powershell
.venv\Scripts\python.exe ml\label_dataset.py
```

**Tahap 2 — Pelatihan Model Murni & Ekspor DB:**
```powershell
.venv\Scripts\python.exe ml\script.py
```

---

## 🐳 Deployment dengan Docker (Produksi)

```bash
# Build & jalankan container
docker compose up -d --build

# Cek log
docker compose logs -f

# Stop
docker compose down
```

File: `Dockerfile`, `docker-compose.yml`, `.dockerignore` sudah tersedia.

---

## 📊 Fitur Dashboard

1. **Ringkasan KPI** — Total komentar, jumlah & persentase per sentimen (filter 7/14/30 hari atau seluruh data)
2. **Tren Sentimen Harian** — Grafik perubahan sentimen berdasarkan tanggal publikasi komentar
3. **Word Cloud & Top 15 Kata** — Per kelas sentimen (Negatif, Netral, Positif)
4. **Live Prediction** — Prediksi real-time 1 komentar + probabilitas per kelas + tombol "Load Komentar Acak"
5. **Batch Prediction** — Unggah CSV (maks. 5.000 baris) → unduh hasil prediksi CSV
6. **Model Metrics** — Classification Report, Confusion Matrix, kurva Training vs Validation Accuracy
7. **Eksplorasi Komentar** — Pencarian, filter sentimen, pengurutan, paginasi, ekspor CSV

---

## 📈 Performa Model Terkini (Eksperimen 6 — Terpilih)

| Metrik                  | Nilai       |
|-------------------------|-------------|
| **Test Accuracy**       | **82.34%**  |
| **Macro F1-Score**      | **81.73%**  |
| **Peak Val Accuracy**   | **81.34%**  (Epoch 4) |

**Per Kelas (Test Set = 1.121):**
| Kelas    | Precision | Recall  | F1-Score | Support |
|----------|-----------|---------|----------|---------|
| Negatif  | 0.8065    | 0.8745  | 0.8391   | 510     |
| Netral   | 0.8326    | 0.7572  | 0.7931   | 243     |
| Positif  | 0.8444    | 0.7962  | 0.8196   | 368     |

**Distribusi Prediksi di SQLite (11.202 komentar):**
- Positif: 3.482 (31.08%)
- Netral: 2.302 (20.55%)
- Negatif: 5.418 (48.37%)

---

## 👥 Tim Kelompok 14

| Nama                        | NIM         | Peran                                                                 |
|-----------------------------|-------------|-----------------------------------------------------------------------|
| **Bayu Mutawakkil**         | 2411522023  | Model Baseline ML Klasik, Inference Pipeline, Backend FastAPI, Dokumentasi |
| **Muhammad Habib**          | 2411522024  | Data Engineering, Pipeline Pelabelan (`ml/label_dataset.py`), Preprocessing Netral (`ml/text_preprocessing.py`), Pure FastText Skip-Gram |
| **Ghezy Pramudinata Briliantama** | 2411522036  | Arsitektur BiLSTM (Dual Global Pooling), Hyperparameter Tuning, Evaluasi Model, UI Dashboard |

---

## 📄 Lisensi

Proyek ini dibuat untuk keperluan akademik **Mata Kuliah Machine Learning (Kelas B, Semester 5)**.