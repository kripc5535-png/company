
# UML Diagrams

This document contains UML diagrams for the e-commerce system.

## Use Case Diagram

The Use Case Diagram illustrates the interactions between users (actors) and the system. It shows the different use cases available to different types of users.

```mermaid
graph TD
  subgraph "Actors"
    Guest
    User
    Admin
  end

  subgraph "Use Cases"
    Register
    Login
    Logout
    ViewProducts[View Products]
    AddToCart[Add to Cart]
    PlaceOrder[Place Order]
    ViewOrderHistory[View Order History]
    ManageProfile[Manage Profile]
    ManageProducts[Manage Products]
    ManageCustomers[Manage Customers]
    ManageOrders[Manage Orders]
    ViewDashboard[View Dashboard/Stats]
  end

  Guest --> Register
  Guest --> Login
  User --> Logout
  User --> ViewProducts
  User --> AddToCart
  User --> PlaceOrder
  User --> ViewOrderHistory
  User --> ManageProfile
  Admin --> ManageProducts
  Admin --> ManageCustomers
  Admin --> ManageOrders
  Admin --> ViewDashboard

  Admin --|> User
```

### Actors:
- **Guest:** A user who is not logged in.
- **User:** A registered and logged-in user.
- **Admin:** A user with administrative privileges.

### Use Cases:
- **Guests can:** Register for a new account, Log in.
- **Users can:** Do everything a guest can, plus: Log out, View products, Add products to the cart, Place an order, View their order history, Manage their profile.
- **Admins can:** Do everything a user can, plus: Manage products, Manage customers, Manage orders, View the dashboard with statistics.

---

## Class Diagram

The Class Diagram shows the structure of the system, including the classes, their attributes, and the relationships between them. This is based on the Prisma schema.

```mermaid
classDiagram
    class User {
        +String id
        +String name
        +String email
        +String password
        +Role role
        +DateTime createdAt
        +String phone
        +String address
        +String postalCode
    }

    class Product {
        +String id
        +String name
        +String description
        +Float price
        +String imageUrl
        +Int stock
        +DateTime createdAt
    }

    class Customer {
        +String id
        +String name
        +String email
        +String phone
        +String address
        +DateTime createdAt
    }

    class Order {
        +String id
        +String invoiceNo
        +String customerId
        +String userId
        +DateTime createdAt
        +OrderStatus status
    }

    class OrderItem {
        +String id
        +String orderId
        +String productId
        +Int quantity
    }

    User "1" -- "0..*" Order : places
    Customer "1" -- "0..*" Order : has
    Order "1" -- "1..*" OrderItem : contains
    Product "1" -- "1..*" OrderItem : includes
```

### Classes:
- **User:** Represents users of the system who can log in.
- **Product:** Represents the products available for sale.
- **Customer:** Represents customer information (could be linked to a User or be separate for guest checkouts).
- **Order:** Represents an order placed by a customer.
- **OrderItem:** Represents a single item within an order.

### Relationships:
- A **User** can place zero or more **Orders**.
- A **Customer** has zero or more **Orders**.
- An **Order** contains one or more **OrderItems**.
- A **Product** can be included in one or more **OrderItems**.
