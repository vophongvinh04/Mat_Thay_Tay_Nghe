# VoiceSign Backend - Setup Guide for macOS

## 🍎 Hướng dẫn Setup Backend Flask cho macOS

Dự án VoiceSign sử dụng Flask backend với các thư viện AI/ML để xử lý:
- **Speech-to-Text** (STT) với Wav2Vec2
- **Sign Language Detection** với MediaPipe
- **Real-time Communication** giữa voice và sign language

## 📋 Yêu cầu hệ thống

- **macOS** (bất kỳ phiên bản nào)
- **Python 3.10+**
- **Terminal** (có sẵn trên macOS)
- **Homebrew** (khuyến nghị)

## 🚀 Setup Nhanh (Tự động)

### Bước 1: Chuẩn bị
```bash
# Di chuyển đến thư mục backend
cd "path/to/VoiceSign-Communication/machine_translation"

# Kiểm tra các file cần thiết
ls -la
# Sẽ thấy: app.py, requirements.txt, setup_mac.sh
```

### Bước 2: Chạy script tự động
```bash
# Cấp quyền thực thi cho script
chmod +x setup_mac.sh

# Chạy script setup tự động
./setup_mac.sh
```

Script sẽ tự động:
- ✅ Kiểm tra và cài đặt Python 3.10+
- ✅ Tạo virtual environment
- ✅ Cài đặt tất cả dependencies
- ✅ Verify installation
- ✅ Tạo script chạy app

### Bước 3: Chạy ứng dụng
```bash
# Chạy ứng dụng
./run_app.sh

# Hoặc cách thủ công:
source .venv/bin/activate
python app.py
```

## 🔧 Setup Thủ công (Chi tiết)

Nếu muốn hiểu rõ từng bước hoặc script tự động không hoạt động:

### 1. Kiểm tra Python
```bash
python3 --version
# Cần Python 3.10+
```

### 2. Cài đặt Python (nếu cần)
```bash
# Cài đặt Homebrew
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Cài đặt Python
brew install python@3.11

# Thêm vào PATH
echo 'export PATH="/opt/homebrew/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

### 3. Tạo Virtual Environment
```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 4. Cài đặt Dependencies
```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 5. Verify Installation
```bash
python -c "import flask, torch, mediapipe, cv2; print('All packages installed successfully!')"
```

### 6. Chạy ứng dụng
```bash
python app.py
```

## 📦 Dependencies chính

Dự án sử dụng các thư viện sau:

| Package | Mục đích | Kích thước |
|---------|----------|------------|
| `flask` | Web framework | ~1MB |
| `torch` | PyTorch cho AI | ~500MB |
| `mediapipe` | Hand/pose detection | ~50MB |
| `opencv-python` | Computer vision | ~100MB |
| `transformers` | Hugging Face models | ~200MB |
| `soundfile` | Audio processing | ~5MB |
| `pydub` | Audio conversion | ~10MB |

**Tổng cộng:** ~865MB (có thể mất 5-10 phút để tải)

## 🌐 Kiểm tra ứng dụng

Sau khi chạy `python app.py`, mở trình duyệt:

- **http://localhost:5000** - Giao diện chính
- **http://localhost:5000/api/health** - Kiểm tra API status

Bạn sẽ thấy output:
```
⏳ Load STT...
✅ STT loaded!
 Frontend dist: ❌ Not found
🤖 TM Model: ✅ Ready
 * Running on http://127.0.0.1:5000
```

## 🛠️ Troubleshooting

### Lỗi thường gặp:

#### 1. "command not found: python3"
```bash
brew install python@3.11
```

#### 2. Lỗi cài đặt OpenCV
```bash
brew install pkg-config
pip install opencv-python-headless
```

#### 3. Lỗi cài đặt MediaPipe
```bash
pip install --upgrade pip
pip install mediapipe
```

#### 4. Lỗi quyền truy cập
```bash
chmod +x setup_mac.sh
chmod +x run_app.sh
```

#### 5. Virtual environment không kích hoạt
```bash
source .venv/bin/activate
# Kiểm tra: which python (sẽ hiển thị path đến .venv)
```

## 📁 Cấu trúc thư mục

```
machine_translation/
├── app.py                 # Flask application chính
├── requirements.txt       # Dependencies
├── setup_mac.sh          # Script setup tự động
├── run_app.sh            # Script chạy app
├── mac_setup_guide.md    # Hướng dẫn chi tiết
├── .venv/                # Virtual environment (sau khi setup)
├── static/
│   └── tm_model/         # Teachable Machine model
└── templates/
    └── index.html        # Frontend template
```

## 🔄 Quản lý Environment

### Kích hoạt environment:
```bash
source .venv/bin/activate
```

### Deactivate environment:
```bash
deactivate
```

### Xóa và tạo lại environment:
```bash
rm -rf .venv
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## 🚀 Production Deployment

### Chạy với Gunicorn:
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Chạy trên port khác:
```bash
PORT=8080 python app.py
```

## 📞 Hỗ trợ

Nếu gặp vấn đề:

1. **Kiểm tra Python version:** `python3 --version`
2. **Kiểm tra virtual environment:** `which python`
3. **Kiểm tra dependencies:** `pip list`
4. **Xem logs lỗi:** Chạy `python app.py` và đọc error messages
5. **Xóa và setup lại:** `rm -rf .venv && ./setup_mac.sh`

## 📝 Ghi chú

- Script `setup_mac.sh` sẽ tự động xử lý hầu hết các vấn đề setup
- Nếu có lỗi, hãy chạy setup thủ công theo hướng dẫn chi tiết
- Virtual environment giúp tránh conflict với Python system
- Dependencies được cài đặt trong `.venv/` không ảnh hưởng đến system

---

**Chúc bạn setup thành công! 🎉**

*Nếu cần hỗ trợ thêm, hãy kiểm tra file `mac_setup_guide.md` để có hướng dẫn chi tiết hơn.*
