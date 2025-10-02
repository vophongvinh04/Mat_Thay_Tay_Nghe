#!/bin/bash

# VoiceSign Backend Setup Script for macOS
# Tự động setup virtual environment và cài đặt dependencies

set -e  # Dừng script nếu có lỗi

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to check Python version
check_python_version() {
    if command_exists python3; then
        PYTHON_VERSION=$(python3 -c "import sys; print(f'{sys.version_info.major}.{sys.version_info.minor}')")
        print_status "Found Python $PYTHON_VERSION"
        
        if python3 -c "import sys; exit(0 if sys.version_info >= (3, 10) else 1)"; then
            print_success "Python version is compatible (3.10+)"
            return 0
        else
            print_error "Python version $PYTHON_VERSION is too old. Need Python 3.10+"
            return 1
        fi
    else
        print_error "Python3 not found"
        return 1
    fi
}

# Function to install Python via Homebrew
install_python() {
    print_status "Installing Python via Homebrew..."
    
    if ! command_exists brew; then
        print_status "Installing Homebrew..."
        /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
        
        # Add Homebrew to PATH
        if [[ -f ~/.zshrc ]]; then
            echo 'export PATH="/opt/homebrew/bin:$PATH"' >> ~/.zshrc
            export PATH="/opt/homebrew/bin:$PATH"
        elif [[ -f ~/.bash_profile ]]; then
            echo 'export PATH="/opt/homebrew/bin:$PATH"' >> ~/.bash_profile
            export PATH="/opt/homebrew/bin:$PATH"
        fi
    fi
    
    brew install python@3.11
    print_success "Python installed successfully"
}

# Function to create virtual environment
create_venv() {
    print_status "Creating virtual environment..."
    
    if [[ -d ".venv" ]]; then
        print_warning "Virtual environment already exists. Removing old one..."
        rm -rf .venv
    fi
    
    python3 -m venv .venv
    print_success "Virtual environment created"
}

# Function to activate virtual environment
activate_venv() {
    print_status "Activating virtual environment..."
    source .venv/bin/activate
    print_success "Virtual environment activated"
}

# Function to upgrade pip
upgrade_pip() {
    print_status "Upgrading pip..."
    python -m pip install --upgrade pip
    print_success "Pip upgraded"
}

# Function to install dependencies
install_dependencies() {
    print_status "Installing dependencies from requirements.txt..."
    
    if [[ ! -f "requirements.txt" ]]; then
        print_error "requirements.txt not found in current directory"
        exit 1
    fi
    
    print_status "This may take several minutes due to large packages (PyTorch, MediaPipe, OpenCV)..."
    pip install -r requirements.txt
    print_success "All dependencies installed"
}

# Function to verify installation
verify_installation() {
    print_status "Verifying installation..."
    
    # Check Flask
    if python -c "import flask; print('Flask version:', flask.__version__)" 2>/dev/null; then
        print_success "Flask installed correctly"
    else
        print_error "Flask installation failed"
        return 1
    fi
    
    # Check PyTorch
    if python -c "import torch; print('PyTorch version:', torch.__version__)" 2>/dev/null; then
        print_success "PyTorch installed correctly"
    else
        print_error "PyTorch installation failed"
        return 1
    fi
    
    # Check MediaPipe
    if python -c "import mediapipe; print('MediaPipe imported successfully')" 2>/dev/null; then
        print_success "MediaPipe installed correctly"
    else
        print_error "MediaPipe installation failed"
        return 1
    fi
    
    # Check OpenCV
    if python -c "import cv2; print('OpenCV version:', cv2.__version__)" 2>/dev/null; then
        print_success "OpenCV installed correctly"
    else
        print_error "OpenCV installation failed"
        return 1
    fi
    
    print_success "All verifications passed!"
}

# Function to create run script
create_run_script() {
    print_status "Creating run script..."
    
    cat > run_app.sh << 'EOF'
#!/bin/bash
# VoiceSign Backend Run Script

echo "🚀 Starting VoiceSign Backend..."

# Check if virtual environment exists
if [[ ! -d ".venv" ]]; then
    echo "❌ Virtual environment not found. Please run setup_mac.sh first."
    exit 1
fi

# Activate virtual environment
echo "⚡ Activating virtual environment..."
source .venv/bin/activate

# Check if app.py exists
if [[ ! -f "app.py" ]]; then
    echo "❌ app.py not found in current directory"
    exit 1
fi

# Run the application
echo "🌐 Starting Flask application..."
echo "📱 Open your browser and go to: http://localhost:5000"
echo "🛑 Press Ctrl+C to stop the server"
echo ""

python app.py
EOF

    chmod +x run_app.sh
    print_success "Run script created: run_app.sh"
}

# Function to create deactivate script
create_deactivate_script() {
    print_status "Creating deactivate script..."
    
    cat > deactivate_env.sh << 'EOF'
#!/bin/bash
# Deactivate virtual environment

if [[ -n "$VIRTUAL_ENV" ]]; then
    deactivate
    echo "✅ Virtual environment deactivated"
else
    echo "ℹ️  No virtual environment is currently active"
fi
EOF

    chmod +x deactivate_env.sh
    print_success "Deactivate script created: deactivate_env.sh"
}

# Main setup function
main() {
    echo "🎯 VoiceSign Backend Setup for macOS"
    echo "======================================"
    echo ""
    
    # Check if we're in the right directory
    if [[ ! -f "app.py" ]]; then
        print_error "app.py not found. Please run this script from the machine_translation directory."
        exit 1
    fi
    
    # Check Python installation
    if ! check_python_version; then
        print_warning "Python 3.10+ not found. Installing Python..."
        install_python
        
        # Re-check after installation
        if ! check_python_version; then
            print_error "Failed to install compatible Python version"
            exit 1
        fi
    fi
    
    # Create virtual environment
    create_venv
    
    # Activate virtual environment
    activate_venv
    
    # Upgrade pip
    upgrade_pip
    
    # Install dependencies
    install_dependencies
    
    # Verify installation
    if verify_installation; then
        print_success "🎉 Setup completed successfully!"
    else
        print_error "❌ Setup completed but some packages failed verification"
        exit 1
    fi
    
    # Create helper scripts
    create_run_script
    create_deactivate_script
    
    echo ""
    echo "📋 Next steps:"
    echo "=============="
    echo "1. To run the application: ./run_app.sh"
    echo "2. To deactivate environment: ./deactivate_env.sh"
    echo "3. To reactivate environment: source .venv/bin/activate"
    echo ""
    echo "🌐 The application will be available at: http://localhost:5000"
    echo ""
    print_success "Setup completed! 🚀"
}

# Run main function
main "$@"
