import subprocess
import sys
import os

def install_requirements():
    """Install required packages"""
    print("📦 Installing required packages...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])
    print("✅ Packages installed successfully!")

def setup_directories():
    """Create necessary directories"""
    directories = ["data", "models"]
    for dir_name in directories:
        os.makedirs(dir_name, exist_ok=True)
        print(f"📁 Created directory: {dir_name}")

def run_predictor():
    """Run the optimized predictor"""
    print("\n🚀 Starting Flight Delay Predictor...")
    from optimized_predictor import FastFlightPredictor
    
    predictor = FastFlightPredictor()
    if not predictor.load_model():
        predictor.train_fast_model()
        predictor.save_model()
    
    print("\n🎉 Setup complete! Ready for predictions.")

if __name__ == "__main__":
    try:
        install_requirements()
        setup_directories()
        run_predictor()
    except Exception as e:
        print(f"❌ Error during setup: {e}")
        print("Please check your Python installation and try again.")
