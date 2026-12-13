use argon2::password_hash::{PasswordHash, PasswordHasher, PasswordVerifier, SaltString};
use argon2::Argon2;
use rand_core::OsRng;
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use std::sync::Mutex;
use tauri::State;
use uuid::Uuid;

#[derive(Serialize, Deserialize, Clone)]
pub struct LocalAccount {
    pub id: String,
    pub username: String,
    pub password_hash: String,
    pub skin_path: Option<String>,
    pub created_at: String,
}

#[derive(Serialize, Clone)]
pub struct PublicAccount {
    pub id: String,
    pub username: String,
    pub skin_path: Option<String>,
}

impl From<&LocalAccount> for PublicAccount {
    fn from(a: &LocalAccount) -> Self {
        PublicAccount { id: a.id.clone(), username: a.username.clone(), skin_path: a.skin_path.clone() }
    }
}

#[derive(Serialize, Deserialize, Default)]
struct Store {
    accounts: Vec<LocalAccount>,
}

pub struct AccountsState(pub Mutex<Store>);

impl AccountsState {
    pub fn load() -> Self {
        let store = fs::read_to_string(store_path())
            .ok()
            .and_then(|s| serde_json::from_str(&s).ok())
            .unwrap_or_default();
        AccountsState(Mutex::new(store))
    }
}

fn data_dir() -> PathBuf {
    let dir = dirs::data_dir().unwrap_or_else(|| PathBuf::from(".")).join("IndusClient");
    let _ = fs::create_dir_all(&dir);
    dir
}

fn store_path() -> PathBuf {
    data_dir().join("accounts.json")
}

fn save(store: &Store) -> Result<(), String> {
    let json = serde_json::to_string_pretty(store).map_err(|e| e.to_string())?;
    fs::write(store_path(), json).map_err(|e| e.to_string())
}

fn hash_password(password: &str) -> Result<String, String> {
    let salt = SaltString::generate(&mut OsRng);
    Argon2::default()
        .hash_password(password.as_bytes(), &salt)
        .map(|h| h.to_string())
        .map_err(|e| e.to_string())
}

fn verify_password(password: &str, hash: &str) -> bool {
    match PasswordHash::new(hash) {
        Ok(parsed) => Argon2::default().verify_password(password.as_bytes(), &parsed).is_ok(),
        Err(_) => false,
    }
}

fn validate_username(username: &str) -> Result<(), String> {
    if username.len() < 3 || username.len() > 20 {
        return Err("Username must be 3–20 characters.".into());
    }
    if !username.chars().all(|c| c.is_ascii_alphanumeric() || c == '_') {
        return Err("Username can only contain letters, numbers and underscores.".into());
    }
    Ok(())
}

fn validate_password(password: &str) -> Result<(), String> {
    if password.len() < 8 {
        return Err("Password must be at least 8 characters.".into());
    }
    Ok(())
}

#[tauri::command]
pub fn list_accounts(state: State<AccountsState>) -> Vec<PublicAccount> {
    let store = state.0.lock().unwrap();
    store.accounts.iter().map(PublicAccount::from).collect()
}

#[tauri::command]
pub fn create_account(state: State<AccountsState>, username: String, password: String) -> Result<PublicAccount, String> {
    validate_username(&username)?;
    validate_password(&password)?;
    let mut store = state.0.lock().unwrap();
    if store.accounts.iter().any(|a| a.username.eq_ignore_ascii_case(&username)) {
        return Err("That username is already taken on this device.".into());
    }
    let account = LocalAccount {
        id: Uuid::new_v4().to_string(),
        username,
        password_hash: hash_password(&password)?,
        skin_path: None,
        created_at: chrono::Utc::now().to_rfc3339(),
    };
    store.accounts.push(account.clone());
    save(&store)?;
    Ok(PublicAccount::from(&account))
}

#[tauri::command]
pub fn login(state: State<AccountsState>, username: String, password: String) -> Result<PublicAccount, String> {
    let store = state.0.lock().unwrap();
    let account = store
        .accounts
        .iter()
        .find(|a| a.username.eq_ignore_ascii_case(&username))
        .ok_or_else(|| "Incorrect username or password.".to_string())?;
    if verify_password(&password, &account.password_hash) {
        Ok(PublicAccount::from(account))
    } else {
        Err("Incorrect username or password.".into())
    }
}

#[tauri::command]
pub fn change_password(state: State<AccountsState>, id: String, current_password: String, new_password: String) -> Result<(), String> {
    validate_password(&new_password)?;
    let mut store = state.0.lock().unwrap();
    let account = store.accounts.iter_mut().find(|a| a.id == id).ok_or("Account not found.")?;
    if !verify_password(&current_password, &account.password_hash) {
        return Err("Current password is incorrect.".into());
    }
    account.password_hash = hash_password(&new_password)?;
    save(&store)
}

#[tauri::command]
pub fn delete_account(state: State<AccountsState>, id: String, password: String) -> Result<(), String> {
    let mut store = state.0.lock().unwrap();
    let account = store.accounts.iter().find(|a| a.id == id).ok_or("Account not found.")?;
    if !verify_password(&password, &account.password_hash) {
        return Err("Incorrect password.".into());
    }
    store.accounts.retain(|a| a.id != id);
    save(&store)
}
