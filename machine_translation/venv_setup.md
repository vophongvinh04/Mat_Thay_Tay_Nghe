# Virtual Environment Setup Guide

This guide walks you through creating a dedicated Python virtual environment and installing all required dependencies for the backend.

## 1. Prerequisites

- **Python 3.10+** installed and available on your PATH.
- Git (optional) if you plan to clone the repository.

Check your Python version:

```powershell
python --version
```

If this command fails, install Python from [python.org](https://www.python.org/downloads/) and ensure "Add Python to PATH" is enabled during setup.

## 2. Get the project source

If you haven't downloaded the backend yet, clone or download it and open a terminal in the project folder (`machine_translation`). For example:

```powershell
cd "F:\Voicesign language\VoiceSign-Communication\machine_translation"
```

## 3. Create the virtual environment

Run the following command to create a `.venv` folder that will hold all project-specific packages:

```powershell
python -m venv .venv
```

If you prefer a different folder name, replace `.venv` with your choice (remember to update later commands accordingly).

## 4. Activate the environment

### Windows PowerShell (recommended)

```powershell
.\.venv\Scripts\Activate.ps1
```

### Windows Command Prompt (optional)

```cmd
.\.venv\Scripts\activate.bat
```

### macOS / Linux (if applicable)

```bash
source .venv/bin/activate
```

Once activated, your prompt should show `(.venv)` at the beginning. All `python` and `pip` commands now use packages inside this environment.

## 5. Upgrade pip (optional but recommended)

```powershell
python -m pip install --upgrade pip
```

## 6. Install project dependencies

Use the provided `requirements.txt` to install all required libraries:

```powershell
python -m pip install -r requirements.txt
```

This may take a few minutes because it downloads large packages such as Torch and Mediapipe.

## 7. Verify the installation

Optionally confirm that Flask starts without import errors:

```powershell
python app.py --help
```

If the command prints usage information or the help message, your environment is ready. To actually run the server, use `python app.py` (and press `Ctrl+C` to stop it when finished).

## 8. Deactivate when finished

When you're done working, deactivate the environment to return to the system Python:

```powershell
deactivate
```

## 9. Re-creating the environment (if needed)

If the environment breaks or you need a clean install, simply delete the `.venv` folder and repeat steps 3–8. You can also force a reinstall of dependencies without deleting the folder:

```powershell
python -m pip install --force-reinstall --no-cache-dir -r requirements.txt
```

---

You're now set up to work on the backend confidently with an isolated environment. Reach out if you need automation scripts or additional platform-specific instructions.
