```mermaid
erDiagram
    User {
        String id PK
        String name
        String email UK
        String password
        Role role
        DateTime createdAt
        String phone
        String address
        String postalCode
    }

    Product {
        String id PK
        String name
        String description
        Float price
        String imageUrl
        Int stock
        DateTime createdAt
    }

    Customer {
        String id PK
        String name
        String email UK
        String phone
        String address
        DateTime createdAt
    }

    Order {
        String id PK
        String invoiceNo UK
        String customerId FK
        String userId FK
        DateTime createdAt
        OrderStatus status
    }

    OrderItem {
        String id PK
        String orderId FK
        String productId FK
        Int quantity
    }

    User ||--o{ Order : "places"
    Customer ||--o{ Order : "has"
    Order ||--|{ OrderItem : "contains"
    Product ||--|{ OrderItem : "includes"
```
