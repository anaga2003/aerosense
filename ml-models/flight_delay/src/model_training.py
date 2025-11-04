"""
Flight Delay Prediction - Model Training Module
Trains multiple ML models and creates ensemble predictions
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score, GridSearchCV
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import xgboost as xgb
import lightgbm as lgb
import joblib
import warnings
warnings.filterwarnings('ignore')

class FlightDelayModelTrainer:
    def __init__(self):
        self.models = {}
        self.model_performance = {}
        self.feature_importance = {}
        
    def prepare_data(self, df, feature_columns, target_type='classification'):
        """Prepare data for training"""
        # Get features
        X = df[feature_columns].copy()
        
        # Get target based on type
        if target_type == 'classification':
            y = df['is_delayed']
        elif target_type == 'regression':
            y = df['arr_delay']
        elif target_type == 'multiclass':
            y = df['delay_category']
        
        # Handle any remaining missing values
        X = X.fillna(X.mean() if X.select_dtypes(include=[np.number]).shape[1] > 0 else 0)
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y if target_type != 'regression' else None
        )
        
        return X_train, X_test, y_train, y_test
    
    def train_classification_models(self, X_train, X_test, y_train, y_test):
        """Train classification models for delay prediction"""
        print("Training classification models...")
        
        models = {}
        performance = {}
        
        # 1. Random Forest Classifier
        print("Training Random Forest Classifier...")
        rf_clf = RandomForestClassifier(
            n_estimators=100,
            max_depth=15,
            min_samples_split=10,
            min_samples_leaf=5,
            random_state=42,
            n_jobs=-1
        )
        rf_clf.fit(X_train, y_train)
        models['random_forest_clf'] = rf_clf
        
        # Evaluate
        y_pred_rf = rf_clf.predict(X_test)
        performance['random_forest_clf'] = {
            'accuracy': accuracy_score(y_test, y_pred_rf),
            'precision': precision_score(y_test, y_pred_rf),
            'recall': recall_score(y_test, y_pred_rf),
            'f1': f1_score(y_test, y_pred_rf)
        }
        
        # 2. XGBoost Classifier
        print("Training XGBoost Classifier...")
        xgb_clf = xgb.XGBClassifier(
            n_estimators=100,
            max_depth=6,
            learning_rate=0.1,
            subsample=0.8,
            colsample_bytree=0.8,
            random_state=42,
            eval_metric='logloss'
        )
        xgb_clf.fit(X_train, y_train)
        models['xgboost_clf'] = xgb_clf
        
        # Evaluate
        y_pred_xgb = xgb_clf.predict(X_test)
        performance['xgboost_clf'] = {
            'accuracy': accuracy_score(y_test, y_pred_xgb),
            'precision': precision_score(y_test, y_pred_xgb),
            'recall': recall_score(y_test, y_pred_xgb),
            'f1': f1_score(y_test, y_pred_xgb)
        }
        
        # 3. LightGBM Classifier
        print("Training LightGBM Classifier...")
        lgb_clf = lgb.LGBMClassifier(
            n_estimators=100,
            max_depth=6,
            learning_rate=0.1,
            subsample=0.8,
            colsample_bytree=0.8,
            random_state=42,
            verbose=-1
        )
        lgb_clf.fit(X_train, y_train)
        models['lightgbm_clf'] = lgb_clf
        
        # Evaluate
        y_pred_lgb = lgb_clf.predict(X_test)
        performance['lightgbm_clf'] = {
            'accuracy': accuracy_score(y_test, y_pred_lgb),
            'precision': precision_score(y_test, y_pred_lgb),
            'recall': recall_score(y_test, y_pred_lgb),
            'f1': f1_score(y_test, y_pred_lgb)
        }
        
        # 4. Logistic Regression
        print("Training Logistic Regression...")
        lr_clf = LogisticRegression(
            max_iter=1000,
            random_state=42
        )
        lr_clf.fit(X_train, y_train)
        models['logistic_regression'] = lr_clf
        
        # Evaluate
        y_pred_lr = lr_clf.predict(X_test)
        performance['logistic_regression'] = {
            'accuracy': accuracy_score(y_test, y_pred_lr),
            'precision': precision_score(y_test, y_pred_lr),
            'recall': recall_score(y_test, y_pred_lr),
            'f1': f1_score(y_test, y_pred_lr)
        }
        
        return models, performance
    
    def train_regression_models(self, X_train, X_test, y_train, y_test):
        """Train regression models for delay duration prediction"""
        print("Training regression models...")
        
        models = {}
        performance = {}
        
        # 1. Random Forest Regressor
        print("Training Random Forest Regressor...")
        rf_reg = RandomForestRegressor(
            n_estimators=100,
            max_depth=15,
            min_samples_split=10,
            min_samples_leaf=5,
            random_state=42,
            n_jobs=-1
        )
        rf_reg.fit(X_train, y_train)
        models['random_forest_reg'] = rf_reg
        
        # Evaluate
        y_pred_rf = rf_reg.predict(X_test)
        performance['random_forest_reg'] = {
            'mae': mean_absolute_error(y_test, y_pred_rf),
            'rmse': np.sqrt(mean_squared_error(y_test, y_pred_rf)),
            'r2': r2_score(y_test, y_pred_rf)
        }
        
        # 2. XGBoost Regressor
        print("Training XGBoost Regressor...")
        xgb_reg = xgb.XGBRegressor(
            n_estimators=100,
            max_depth=6,
            learning_rate=0.1,
            subsample=0.8,
            colsample_bytree=0.8,
            random_state=42
        )
        xgb_reg.fit(X_train, y_train)
        models['xgboost_reg'] = xgb_reg
        
        # Evaluate
        y_pred_xgb = xgb_reg.predict(X_test)
        performance['xgboost_reg'] = {
            'mae': mean_absolute_error(y_test, y_pred_xgb),
            'rmse': np.sqrt(mean_squared_error(y_test, y_pred_xgb)),
            'r2': r2_score(y_test, y_pred_xgb)
        }
        
        # 3. LightGBM Regressor
        print("Training LightGBM Regressor...")
        lgb_reg = lgb.LGBMRegressor(
            n_estimators=100,
            max_depth=6,
            learning_rate=0.1,
            subsample=0.8,
            colsample_bytree=0.8,
            random_state=42,
            verbose=-1
        )
        lgb_reg.fit(X_train, y_train)
        models['lightgbm_reg'] = lgb_reg
        
        # Evaluate
        y_pred_lgb = lgb_reg.predict(X_test)
        performance['lightgbm_reg'] = {
            'mae': mean_absolute_error(y_test, y_pred_lgb),
            'rmse': np.sqrt(mean_squared_error(y_test, y_pred_lgb)),
            'r2': r2_score(y_test, y_pred_lgb)
        }
        
        return models, performance
    
    def create_ensemble_model(self, models, X_test, y_test, model_type='classification'):
        """Create ensemble predictions from multiple models"""
        predictions = {}
        
        for model_name, model in models.items():
            if model_type == 'classification':
                predictions[model_name] = model.predict_proba(X_test)[:, 1]  # Probability of delay
            else:
                predictions[model_name] = model.predict(X_test)
        
        # Simple averaging ensemble
        ensemble_pred = np.mean(list(predictions.values()), axis=0)
        
        if model_type == 'classification':
            ensemble_pred_binary = (ensemble_pred > 0.5).astype(int)
            ensemble_performance = {
                'accuracy': accuracy_score(y_test, ensemble_pred_binary),
                'precision': precision_score(y_test, ensemble_pred_binary),
                'recall': recall_score(y_test, ensemble_pred_binary),
                'f1': f1_score(y_test, ensemble_pred_binary)
            }
        else:
            ensemble_performance = {
                'mae': mean_absolute_error(y_test, ensemble_pred),
                'rmse': np.sqrt(mean_squared_error(y_test, ensemble_pred)),
                'r2': r2_score(y_test, ensemble_pred)
            }
        
        return ensemble_pred, ensemble_performance
    
    def extract_feature_importance(self, models, feature_columns):
        """Extract feature importance from trained models"""
        importance_dict = {}
        
        for model_name, model in models.items():
            if hasattr(model, 'feature_importances_'):
                importance_dict[model_name] = dict(zip(feature_columns, model.feature_importances_))
            elif hasattr(model, 'coef_'):
                importance_dict[model_name] = dict(zip(feature_columns, np.abs(model.coef_)))
        
        return importance_dict
    
    def save_models(self, models, model_type='classification'):
        """Save trained models to disk"""
        model_dir = f"models/{model_type}/"
        import os
        os.makedirs(model_dir, exist_ok=True)
        
        for model_name, model in models.items():
            filename = f"{model_dir}{model_name}.pkl"
            joblib.dump(model, filename)
            print(f"Model saved: {filename}")
    
    def train_all_models(self, df, feature_columns):
        """Train all models for both classification and regression"""
        print("Starting comprehensive model training...")
        
        # Classification models
        print("\n" + "="*50)
        print("CLASSIFICATION MODELS (Delayed vs On-time)")
        print("="*50)
        
        X_train_clf, X_test_clf, y_train_clf, y_test_clf = self.prepare_data(
            df, feature_columns, 'classification'
        )
        
        clf_models, clf_performance = self.train_classification_models(
            X_train_clf, X_test_clf, y_train_clf, y_test_clf
        )
        
        # Ensemble for classification
        ensemble_pred_clf, ensemble_perf_clf = self.create_ensemble_model(
            clf_models, X_test_clf, y_test_clf, 'classification'
        )
        clf_performance['ensemble'] = ensemble_perf_clf
        
        # Regression models
        print("\n" + "="*50)
        print("REGRESSION MODELS (Delay Duration)")
        print("="*50)
        
        X_train_reg, X_test_reg, y_train_reg, y_test_reg = self.prepare_data(
            df, feature_columns, 'regression'
        )
        
        reg_models, reg_performance = self.train_regression_models(
            X_train_reg, X_test_reg, y_train_reg, y_test_reg
        )
        
        # Ensemble for regression
        ensemble_pred_reg, ensemble_perf_reg = self.create_ensemble_model(
            reg_models, X_test_reg, y_test_reg, 'regression'
        )
        reg_performance['ensemble'] = ensemble_perf_reg
        
        # Feature importance
        clf_importance = self.extract_feature_importance(clf_models, feature_columns)
        reg_importance = self.extract_feature_importance(reg_models, feature_columns)
        
        # Save everything
        self.models['classification'] = clf_models
        self.models['regression'] = reg_models
        self.model_performance['classification'] = clf_performance
        self.model_performance['regression'] = reg_performance
        self.feature_importance['classification'] = clf_importance
        self.feature_importance['regression'] = reg_importance
        
        # Save models to disk
        self.save_models(clf_models, 'classification')
        self.save_models(reg_models, 'regression')
        
        # Print results
        self.print_results()
        
        return self.models, self.model_performance
    
    def print_results(self):
        """Print training results"""
        print("\n" + "="*60)
        print("MODEL TRAINING RESULTS")
        print("="*60)
        
        # Classification results
        print("\nCLASSIFICATION RESULTS:")
        print("-" * 40)
        for model_name, metrics in self.model_performance['classification'].items():
            print(f"{model_name:20} | Accuracy: {metrics['accuracy']:.3f} | "
                  f"Precision: {metrics['precision']:.3f} | "
                  f"Recall: {metrics['recall']:.3f} | "
                  f"F1: {metrics['f1']:.3f}")
        
        # Regression results
        print("\nREGRESSION RESULTS:")
        print("-" * 40)
        for model_name, metrics in self.model_performance['regression'].items():
            print(f"{model_name:20} | MAE: {metrics['mae']:.2f}min | "
                  f"RMSE: {metrics['rmse']:.2f}min | "
                  f"R²: {metrics['r2']:.3f}")

if __name__ == "__main__":
    from data_preprocessing import FlightDataPreprocessor
    from feature_engineering import FlightFeatureEngineer
    
    # Load and preprocess data
    print("Loading and preprocessing data...")
    preprocessor = FlightDataPreprocessor()
    df = preprocessor.preprocess_pipeline()
    
    # Engineer features
    print("Engineering features...")
    engineer = FlightFeatureEngineer()
    df_engineered, feature_cols = engineer.engineer_features(df)
    
    # Train models
    trainer = FlightDelayModelTrainer()
    models, performance = trainer.train_all_models(df_engineered, feature_cols)
    
    print("\n🎉 Model training completed successfully!")
    print(f"Models saved in: models/ directory")
    print(f"Best Classification F1-Score: {max([p['f1'] for p in performance['classification'].values()]):.3f}")
    print(f"Best Regression R²: {max([p['r2'] for p in performance['regression'].values()]):.3f}")