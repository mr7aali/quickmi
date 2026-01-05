````mermaid
erDiagram
```mermaid
erDiagram
    USERS {
        UUID id PK
        string role
        string full_name
        string phone
        string email
        boolean is_verified
        boolean is_blocked
        timestamp created_at
    }

    USER_VERIFICATIONS {
        UUID id PK
        UUID user_id FK
        string verification_type
        string document_url
        string status
        timestamp verified_at
    }

    RIDER_PROFILES {
        UUID user_id PK, FK
        string rider_type
        string vehicle_number
        boolean is_online
        float rating
    }

    MERCHANT_PROFILES {
        UUID user_id PK, FK
        string business_name
        boolean approved
        timestamp created_at
    }

    ORDERS {
        UUID id PK
        UUID customer_id FK
        UUID rider_id FK
        string order_type
        string category
        string pickup_address
        string dropoff_address
        float pickup_lat
        float pickup_lng
        float drop_lat
        float drop_lng
        timestamp scheduled_time
        string status
        decimal amount
        timestamp created_at
    }

    ORDER_PROOFS {
        UUID id PK
        UUID order_id FK
        string proof_type
        string image_url
        string video_url
        timestamp created_at
    }

    LIVE_TRACKING {
        UUID order_id PK, FK
        float lat
        float lng
        timestamp updated_at
    }

    WALLETS {
        UUID user_id PK, FK
        decimal balance
        timestamp updated_at
    }

    WALLET_TRANSACTIONS {
        UUID id PK
        UUID user_id FK
        UUID order_id FK
        string type
        decimal amount
        string reference
        string status
        timestamp created_at
    }

    CANCELLATION_LOGS {
        UUID id PK
        UUID user_id FK
        UUID order_id FK
        string reason
        timestamp created_at
    }

    RESTRICTIONS {
        UUID id PK
        UUID user_id FK
        string reason
        timestamp restricted_until
        timestamp created_at
    }

    CHAT_MESSAGES {
        UUID id PK
        UUID order_id FK
        UUID sender_id FK
        string message
        timestamp created_at
    }

    NOTIFICATIONS {
        UUID id PK
        UUID user_id FK
        string title
        string body
        boolean is_read
        timestamp created_at
    }

    RATINGS {
        UUID id PK
        UUID order_id FK
        UUID rater_id FK
        UUID ratee_id FK
        int rating
        string comment
        timestamp created_at
    }

    USERS ||--o{ USER_VERIFICATIONS : has
    USERS ||--|| RIDER_PROFILES : is
    USERS ||--|| MERCHANT_PROFILES : is
    USERS ||--o{ ORDERS : places
    USERS ||--o{ ORDERS : fulfills
    ORDERS ||--o{ ORDER_PROOFS : has
    ORDERS ||--|| LIVE_TRACKING : tracks
    USERS ||--|| WALLETS : owns
    USERS ||--o{ WALLET_TRANSACTIONS : makes
    ORDERS ||--o{ WALLET_TRANSACTIONS : linked_to
    USERS ||--o{ CANCELLATION_LOGS : triggers
    USERS ||--o{ RESTRICTIONS : receives
    ORDERS ||--o{ CHAT_MESSAGES : has
    USERS ||--o{ CHAT_MESSAGES : sends
    USERS ||--o{ NOTIFICATIONS : receives
    ORDERS ||--o{ RATINGS : generates
    USERS ||--o{ RATINGS : gives
    USERS ||--o{ RATINGS : receives
````

...

```

```
