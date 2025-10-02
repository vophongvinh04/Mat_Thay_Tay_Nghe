#!/bin/bash
# Script để tạo symbolic link từ Flask project đến dist folder

# Thay đổi đường dẫn này thành đường dẫn thực tế của Flask project
FLASK_PROJECT_PATH="/path/to/your/flask/project"
FRONTEND_DIST_PATH="$(pwd)/dist"

echo "Creating symbolic link..."
ln -sf "$FRONTEND_DIST_PATH" "$FLASK_PROJECT_PATH/dist"

echo "Symbolic link created: $FLASK_PROJECT_PATH/dist -> $FRONTEND_DIST_PATH"