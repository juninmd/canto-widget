//! RAM caches with a ceiling: the entry stamped longest ago goes first, the same eviction as the steam cache.
use std::collections::HashMap;
use std::hash::Hash;
use std::sync::Mutex;

use crate::resilient::LockExt;

pub struct Capped<K, V>(Mutex<HashMap<K, (i64, V)>>);

impl<K, V> Default for Capped<K, V> {
    fn default() -> Self {
        Self(Mutex::new(HashMap::new()))
    }
}

impl<K: Eq + Hash + Clone, V: Clone> Capped<K, V> {
    /// The value with the stamp it was stored at.
    pub fn get(&self, key: &K) -> Option<(i64, V)> {
        self.0.lock_safe().get(key).cloned()
    }

    pub fn put(&self, key: K, value: V, at: i64, max: usize) {
        let mut map = self.0.lock_safe();
        map.insert(key, (at, value));
        while map.len() > max {
            let Some(oldest) = map.iter().min_by_key(|(_, (stamp, _))| *stamp).map(|(k, _)| k.clone()) else {
                break;
            };
            map.remove(&oldest);
        }
    }

    pub fn clear(&self) {
        self.0.lock_safe().clear();
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_oldest_stamp_goes_first_and_the_ceiling_holds() {
        let cache: Capped<String, i64> = Capped::default();
        for i in 0..=10i64 {
            cache.put(format!("k{i}"), i, i, 4);
        }
        assert!(cache.get(&"k6".to_string()).is_none(), "the oldest was dropped");
        assert_eq!(cache.get(&"k7".to_string()), Some((7, 7)));
        assert_eq!(cache.get(&"k10".to_string()), Some((10, 10)), "the newest is kept");
        cache.clear();
        assert!(cache.get(&"k10".to_string()).is_none());
    }
}
