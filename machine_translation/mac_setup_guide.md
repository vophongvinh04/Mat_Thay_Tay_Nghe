# Hướng dẫn Setup Backend Flask cho MAC

Hướng dẫn này sẽ giúp bạn setup backend Flask với virtual environment trên macOS một cách chi tiết từng bước.

## 📋 Yêu cầu hệ thống

- **macOS** (bất kỳ phiên bản nào hỗ trợ Python 3.10+)
- **Python 3.10+** 
- **Terminal** (có sẵn trên macOS)
- **Homebrew** (khuyến nghị để cài đặt Python)

## 🚀 Bước 1: Kiểm tra và cài đặt Python

### Kiểm tra Python hiện tại:
```bash
python3 --version
```

### Nếu chưa có Python hoặc phiên bản cũ:
```bash
# Cài đặt Homebrew (nếu chưa có)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Cài đặt Python 3.11
brew install python@3.11

# Thêm vào PATH (thêm vào ~/.zshrc hoặc ~/.bash_profile)
echo 'export PATH="/opt/homebrew/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

## 📁 Bước 2: Chuẩn bị thư mục dự án

```bash
# Di chuyển đến thư mục dự án
cd "/path/to/VoiceSign-Communication/machine_translation"

# Kiểm tra các file cần thiết
ls -la
# Bạn sẽ thấy: app.py, requirements.txt, static/, templates/
```

## 🐍 Bước 3: Tạo Virtual Environment

```bash
# Tạo virtual environment
python3 -m venv .venv

# Kiểm tra thư mục .venv đã được tạo
ls -la .venv/
```

## ⚡ Bước 4: Kích hoạt Virtual Environment

```bash
# Kích hoạt virtual environment
source .venv/bin/activate

# Kiểm tra đã kích hoạt thành công (sẽ thấy (.venv) ở đầu dòng)
which python
# Kết quả sẽ là: /path/to/your/project/.venv/bin/python
```

## 📦 Bước 5: Cập nhật pip

```bash
# Cập nhật pip lên phiên bản mới nhất
python -m pip install --upgrade pip
```

## 🔧 Bước 6: Cài đặt các thư viện

```bash
# Cài đặt tất cả dependencies từ requirements.txt
pip install -r requirements.txt
```

**Lưu ý:** Quá trình này có thể mất 5-10 phút vì cần tải xuống các thư viện lớn như:
- `torch` (PyTorch)
- `mediapipe` (Google MediaPipe)
- `opencv-python` (OpenCV)
- `transformers` (Hugging Face)

## ✅ Bước 7: Kiểm tra cài đặt

```bash
# Kiểm tra Flask có thể import được không
python -c "import flask; print('Flask version:', flask.__version__)"

# Kiểm tra các thư viện quan trọng khác
python -c "import torch; print('PyTorch version:', torch.__version__)"
python -c "import mediapipe; print('MediaPipe imported successfully')"
python -c "import cv2; print('OpenCV version:', cv2.__version__)"
```

## 🚀 Bước 8: Chạy ứng dụng

```bash
# Chạy Flask app
python app.py
```

Bạn sẽ thấy output tương tự:
```
⏳ Load STT...
✅ STT loaded!
 Frontend dist: ❌ Not found
🤖 TM Model: ✅ Ready
 * Running on all addresses (0.0.0.0)
 * Running on http://127.0.0.1:5000
 * Running on http://[::1]:5000
```

## 🌐 Bước 9: Kiểm tra ứng dụng

Mở trình duyệt và truy cập:
- **http://localhost:5000** - Giao diện chính
- **http://localhost:5000/api/health** - Kiểm tra trạng thái API

## 🔄 Bước 10: Dừng và khởi động lại

```bash
# Dừng server (Ctrl + C trong terminal)

# Để khởi động lại, chỉ cần:
source .venv/bin/activate
python app.py
```

## 🛠️ Troubleshooting

### Lỗi thường gặp và cách khắc phục:

#### 1. Lỗi "command not found: python3"
```bash
# Cài đặt Python qua Homebrew
brew install python@3.11
```

#### 2. Lỗi khi cài đặt OpenCV
```bash
# Cài đặt dependencies cho OpenCV
brew install pkg-config
pip install opencv-python-headless
```

#### 3. Lỗi khi cài đặt MediaPipe
```bash
# Cài đặt dependencies cho MediaPipe
pip install --upgrade pip
pip install mediapipe
```

#### 4. Lỗi khi cài đặt PyTorch
```bash
# Cài đặt PyTorch cho macOS
pip install torch torchvision torchaudio
```

#### 5. Lỗi quyền truy cập
```bash
# Cấp quyền cho thư mục
chmod +x .venv/bin/activate
```

## 📝 Script tự động (Tùy chọn)

Tạo file `setup_mac.sh` để tự động hóa quá trình:

```bash
#!/bin/bash
echo "🚀 Setting up VoiceSign Backend for macOS..."

# Tạo virtual environment
echo "📦 Creating virtual environment..."
python3 -m venv .venv

# Kích hoạt virtual environment
echo "⚡ Activating virtual environment..."
source .venv/bin/activate

# Cập nhật pip
echo "🔄 Upgrading pip..."
python -m pip install --upgrade pip

# Cài đặt dependencies
echo "📚 Installing dependencies..."
pip install -r requirements.txt

echo "✅ Setup completed! To run the app:"
echo "   source .venv/bin/activate"
echo "   python app.py"
```

Chạy script:
```bash
chmod +x setup_mac.sh
./setup_mac.sh
```

## 🔧 Cấu hình nâng cao

### Thay đổi port mặc định:
```bash
# Chạy trên port khác
PORT=8080 python app.py
```

### Chạy ở chế độ production:
```bash
# Cài đặt gunicorn
pip install gunicorn

# Chạy với gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

## 📞 Hỗ trợ

Nếu gặp vấn đề, hãy kiểm tra:
1. Python version: `python3 --version`
2. Virtual environment đã kích hoạt: `which python`
3. Dependencies đã cài đặt: `pip list`
4. Logs lỗi trong terminal khi chạy `python app.py`

---

**Chúc bạn setup thành công! 🎉**
