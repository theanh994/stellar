#![cfg(test)]
use super::*;
use soroban_sdk::{testutils::{Address as _}, Bytes, Env, Symbol, symbol_short};

#[test]
fn test_register_verify_authorize() {
    let env = Env::default();
    env.mock_all_auths(); // Mô phỏng xác thực trong môi trường test
    let contract_id = env.register_contract(None, StellarDID);
    let client = StellarDIDClient::new(&env, &contract_id);

    let user = Address::generate(&env);
    let third_party = Address::generate(&env);
    let attr_key = symbol_short!("email");
    let attr_value = Bytes::from_slice(&env, b"alice@example.com");

    // Test register và verify
    client.register(&user, &attr_key, &attr_value);
    let is_verified = client.verify(&user, &attr_key, &attr_value);
    assert!(is_verified);

    let wrong_value = Bytes::from_slice(&env, b"bob@example.com");
    let is_wrong = client.verify(&user, &attr_key, &wrong_value);
    assert!(!is_wrong);

    // Test authorize và shared attribute
    client.authorize(&user, &third_party, &attr_key);
    let shared_hash = client.get_shared_attribute(&user, &third_party, &attr_key);
    let stored_hash = client.get_attribute(&user, &attr_key);
    assert_eq!(shared_hash, stored_hash);
}

#[test]
#[should_panic]
fn test_unauthorized_access_panics() {
    let env = Env::default();
    env.mock_all_auths();
    let contract_id = env.register_contract(None, StellarDID);
    let client = StellarDIDClient::new(&env, &contract_id);

    let user = Address::generate(&env);
    let unauthorized_party = Address::generate(&env);
    let attr_key = symbol_short!("email");
    let attr_value = Bytes::from_slice(&env, b"alice@example.com");

    client.register(&user, &attr_key, &attr_value);
    // This call is expected to panic because unauthorized_party wasn't authorized
    client.get_shared_attribute(&user, &unauthorized_party, &attr_key);
}