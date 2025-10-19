#![no_std]
use soroban_sdk::{contract, contractimpl, Address, Bytes, BytesN, Env, Map, Symbol, map, symbol_short};
use sha2::{Digest, Sha256};

#[contract]
pub struct StellarDID;

const IDENTITIES: Symbol = symbol_short!("IDENTS"); // Map<Address, Map<Symbol, BytesN<32>>>
const AUTHORIZED: Symbol = symbol_short!("AUTH");   // Map<Address, Map<Address, Symbol>>

#[contractimpl]
impl StellarDID {
    /// Đăng ký hoặc cập nhật một attribute (e.g., email, name) cho user
    pub fn register(e: Env, user: Address, attr_key: Symbol, attr_value: Bytes) {
        user.require_auth();
        let mut hasher = Sha256::new();
        let mut bytes = [0u8; 32];
        for (i, byte) in attr_value.iter().enumerate() {
            if i < 32 {
                bytes[i] = byte;
            } else {
                break;
            }
        }
        hasher.update(&bytes[..attr_value.len() as usize]);
        let hash_array = hasher.finalize();
        let mut hash_bytes = [0u8; 32];
        hash_bytes.copy_from_slice(&hash_array);
        let hash: BytesN<32> = BytesN::from_array(&e, &hash_bytes);
        let mut identities: Map<Address, Map<Symbol, BytesN<32>>> = 
            e.storage().instance().get(&IDENTITIES).unwrap_or(map![&e]);
        let mut user_attrs = identities.get(user.clone()).unwrap_or(map![&e]);
        user_attrs.set(attr_key, hash);
        identities.set(user.clone(), user_attrs);
        e.storage().instance().set(&IDENTITIES, &identities);
        e.storage().instance().extend_ttl(100, 200);
    }

    /// Lấy hash của attribute cho user
    pub fn get_attribute(e: Env, user: Address, attr_key: Symbol) -> BytesN<32> {
        let identities: Map<Address, Map<Symbol, BytesN<32>>> = 
            e.storage().instance().get(&IDENTITIES).unwrap_or(map![&e]);
        let user_attrs = identities.get(user).unwrap_or(map![&e]);
        user_attrs.get(attr_key).unwrap_or(BytesN::from_array(&e, &[0; 32]))
    }

    /// Xác minh attribute bằng cách so sánh hash
    pub fn verify(e: Env, user: Address, attr_key: Symbol, challenge_data: Bytes) -> bool {
        let stored_hash = Self::get_attribute(e.clone(), user.clone(), attr_key);
        let mut hasher = Sha256::new();
        let mut bytes = [0u8; 32];
        for (i, byte) in challenge_data.iter().enumerate() {
            if i < 32 {
                bytes[i] = byte;
            } else {
                break;
            }
        }
        hasher.update(&bytes[..challenge_data.len() as usize]);
        let challenge_hash_array = hasher.finalize();
        let mut challenge_hash_bytes = [0u8; 32];
        challenge_hash_bytes.copy_from_slice(&challenge_hash_array);
        let challenge_hash: BytesN<32> = BytesN::from_array(&e, &challenge_hash_bytes);
        stored_hash == challenge_hash
    }

    /// Ủy quyền cho bên thứ ba truy cập một attribute cụ thể
    pub fn authorize(e: Env, user: Address, third_party: Address, attr_key: Symbol) {
        user.require_auth();
        let mut authorized: Map<Address, Map<Address, Symbol>> = 
            e.storage().instance().get(&AUTHORIZED).unwrap_or(map![&e]);
        let mut user_auth = authorized.get(user.clone()).unwrap_or(map![&e]);
        user_auth.set(third_party.clone(), attr_key);
        authorized.set(user.clone(), user_auth);
        e.storage().instance().set(&AUTHORIZED, &authorized);
        e.storage().instance().extend_ttl(100, 200);
    }

    /// Lấy attribute bởi bên thứ ba (nếu được ủy quyền)
    pub fn get_shared_attribute(e: Env, user: Address, third_party: Address, attr_key: Symbol) -> BytesN<32> {
        third_party.require_auth();
        let authorized: Map<Address, Map<Address, Symbol>> = 
            e.storage().instance().get(&AUTHORIZED).unwrap_or(map![&e]);
        let user_auth = authorized.get(user.clone()).unwrap_or(map![&e]);
        if user_auth.get(third_party.clone()).unwrap_or(symbol_short!("")) == attr_key {
            Self::get_attribute(e, user, attr_key)
        } else {
            panic!("Unauthorized access")
        }
    }
}

mod test;