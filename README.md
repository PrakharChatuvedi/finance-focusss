# Finance Focus

"PERSONAL FINANCE ANALYTICS DASHBOARD"

Build a complete but simple **Personal Finance Analytics Dashboard** as an  college project.

The purpose of the project is to demonstrate how a web-based application can help users manage their personal finances by recording income and expenses, setting budgets, tracking savings, and visualizing financial data through an interactive dashboard.

The application should prioritize **working functionality, clean UI, and easy demonstration** rather than advanced production-level features.

Do not add unnecessary AI features, banking integration, investment tracking, cryptocurrency, cloud synchronization, or complex financial services.

---

## 1. PROJECT NAME

**Personal Finance Analytics Dashboard**

Subtitle:

**Track. Analyze. Plan.**

---

# 2. CORE MVP FEATURES

The application must contain only these major features:

1. User Login / Registration
2. Dashboard
3. Income Management
4. Expense Management
5. Budget Management
6. Financial Analytics
7. Savings Tracking
8. Transaction Search and Filtering
9. Basic Monthly Report
10. Profile / Logout

These features should be fully connected and functional.

---

# 3. TECHNOLOGY

Use a simple modern stack:

### Frontend

* React.js
* JavaScript or TypeScript
* Tailwind CSS
* Recharts or Chart.js
* Lucide React icons

### Backend

* Node.js
* Express.js

### Database

* MongoDB

### Authentication

* JWT
* bcrypt

If a full backend/database setup makes the project difficult to run, create the application architecture so that it can initially run with local/demo data while keeping the code ready for MongoDB integration.

---

# 4. DESIGN

Create a clean and professional finance dashboard.

The design should look suitable for a college project presentation.

Use:

* White/light background
* Dark text
* Green for income
* Red for expenses
* Blue for general information
* Orange for warnings
* Rounded cards
* Subtle shadows
* Clean spacing
* Simple charts
* Professional typography

Do not make it overly complicated.

The dashboard should immediately communicate:

**How much money came in?**

**How much was spent?**

**How much was saved?**

**Where was the money spent?**

**Am I within my budget?**

---

# 5. LOGIN PAGE

Create a simple login page.

Fields:

* Email
* Password

Buttons:

**Login**

**Create Account**

For the NTCC demonstration, also provide a **Demo Login** option.

Example:

Email:

[demo@finance.com](mailto:demo@finance.com)

Password:

demo123

The demo account should contain realistic sample financial data.

---

# 6. REGISTRATION PAGE

Create a simple registration form.

Fields:

* Full Name
* Email
* Password
* Confirm Password

Validate required fields.

After registration, redirect the user to the dashboard.

---

# 7. DASHBOARD

The dashboard is the main feature of the project.

Create a sidebar containing:

* Dashboard
* Transactions
* Budgets
* Analytics
* Reports
* Profile
* Logout

The main dashboard should contain the following sections.

---

# 8. FINANCIAL SUMMARY CARDS

At the top of the dashboard display four cards.

### Total Income

Example:

₹60,000

### Total Expenses

Example:

₹35,500

### Total Savings

Example:

₹24,500

### Remaining Budget

Example:

₹14,500

These values must be calculated from actual transaction and budget data.

Do not hard-code them.

---

# 9. INCOME VS EXPENSE CHART

Create a simple line or bar chart.

Show monthly:

* Income
* Expenses

Example:

January

Income: ₹50,000

Expenses: ₹32,000

February

Income: ₹55,000

Expenses: ₹35,000

March

Income: ₹60,000

Expenses: ₹38,000

Use realistic sample data for the demo account.

The chart should update when transactions are added.

---

# 10. EXPENSE CATEGORY CHART

Create a pie/donut chart showing where the user spends money.

Use categories such as:

* Food
* Transport
* Shopping
* Entertainment
* Education
* Healthcare
* Bills
* Rent
* Other

Display both:

* Amount
* Percentage

Example:

Food — ₹5,000 — 20%

Transport — ₹3,000 — 12%

Shopping — ₹4,500 — 18%

---

# 11. RECENT TRANSACTIONS

Show the latest transactions on the dashboard.

Each transaction should contain:

* Date
* Description
* Category
* Type
* Amount

Example:

Salary

Income

+₹60,000

Groceries

Food

-₹1,200

Petrol

Transport

-₹1,500

Shopping

-₹2,500

Use green for income and red for expenses.

Add a:

**View All Transactions**

button.

---

# 12. TRANSACTIONS PAGE

Create a dedicated transaction page.

Display all transactions in a clean table.

Columns:

| Date | Description | Category | Type | Amount | Action |

Actions:

* Edit
* Delete

Provide:

**+ Add Transaction**

button.

---

# 13. ADD TRANSACTION

Create a simple form.

Fields:

### Transaction Type

* Income
* Expense

### Amount

### Description

### Category

For expenses:

* Food
* Transport
* Shopping
* Entertainment
* Education
* Healthcare
* Bills
* Rent
* Other

For income:

* Salary
* Freelance
* Business
* Investment
* Gift
* Other

### Date

### Payment Method

* Cash
* UPI
* Debit Card
* Credit Card
* Bank Transfer
* Other

After submitting:

Show:

**Transaction added successfully.**

Immediately update the dashboard.

---

# 14. EDIT AND DELETE TRANSACTIONS

Allow users to edit existing transactions.

When deleting a transaction, show a confirmation dialog:

**"Are you sure you want to delete this transaction?"**

After deletion, automatically update:

* Total income
* Total expenses
* Savings
* Charts
* Recent transactions

---

# 15. BUDGET MANAGEMENT

Create a simple Budgets page.

Users should be able to create a monthly budget for categories.

Example:

Food:

Budget = ₹8,000

Spent = ₹5,500

Remaining = ₹2,500

Usage = 68.75%

Display each budget using a progress bar.

Use simple status indicators:

Below 70%:

**On Track**

70–90%:

**Near Limit**

Above 90%:

**Warning**

Above 100%:

**Exceeded**

---

# 16. ADD BUDGET

Create a form:

Category

Monthly Budget

Month

Save Budget

Example:

Food

₹8,000

August 2026

---

# 17. SAVINGS TRACKING

Calculate savings automatically:

**Savings = Total Income − Total Expenses**

Display:

Total Savings

Savings Rate

Example:

Income:

₹60,000

Expenses:

₹35,500

Savings:

₹24,500

Savings Rate:

40.8%

Also display a simple savings trend chart.

---

# 18. ANALYTICS PAGE

Create a simple analytics page.

It should contain:

### Monthly Income vs Expenses

Bar chart

### Expense Distribution

Pie chart

### Savings Trend

Line chart

### Top Spending Category

Example:

Food

### Total Spending

Example:

₹35,500

### Savings Rate

Example:

40.8%

Keep the analytics understandable.

The purpose is to demonstrate how raw transaction data can be converted into useful visual insights.

---

# 19. BASIC FINANCIAL INSIGHTS

Add a small section called:

**Financial Insights**

Generate simple rule-based messages from the user's actual data.

Examples:

If expenses are greater than income:

**"Your expenses are higher than your income this month."**

If savings rate is above 30%:

**"You are maintaining a healthy savings rate this month."**

If a budget is above 90%:

**"Your Food budget is close to its monthly limit."**

If one category is the highest:

**"Food is your highest spending category this month."**

These should be generated from actual calculations.

Do not use AI.

---

# 20. SEARCH AND FILTER

Add simple transaction filtering.

Allow users to filter by:

* Category
* Income / Expense
* Date
* Search description

Example:

Search:

"Food"

Show only food-related transactions.

---

# 21. MONTHLY REPORT

Create a simple Reports page.

Allow the user to select a month.

Display:

### Monthly Income

₹60,000

### Monthly Expenses

₹35,500

### Monthly Savings

₹24,500

### Savings Rate

40.8%

### Highest Spending Category

Food

### Budget Status

Within Budget

Also display a simple monthly chart.

Add:

**Print Report**

button.

If possible, add:

**Download CSV**

but this is optional.

---

# 22. PROFILE PAGE

Create a basic profile page.

Display:

* Name
* Email
* Account creation date

Allow:

* Edit Name
* Change Password
* Logout

Do not create unnecessary account-management features.

---

# 23. DEMO DATA

The application must include realistic demo data so the dashboard looks complete during the NTCC presentation.

Create approximately 3–6 months of transactions.

Example income:

Salary — ₹60,000

Freelance — ₹8,000

Example expenses:

Rent — ₹12,000

Food — ₹6,000

Transport — ₹3,000

Shopping — ₹4,500

Entertainment — ₹2,000

Bills — ₹3,500

Education — ₹2,500

The data should produce meaningful charts.

The user should be able to add new transactions during the demonstration and see the dashboard update.

---

# 24. RESPONSIVE DESIGN

The website must work on:

* Desktop
* Laptop
* Tablet
* Mobile

Desktop:

Sidebar + main dashboard

Mobile:

Collapsible sidebar

Cards should stack vertically.

Charts should resize automatically.

Tables should become horizontally scrollable or card-based.

---

# 25. BASIC SECURITY

Implement basic security suitable for an academic project:

* Password hashing
* JWT authentication
* Protected dashboard routes
* User-specific transactions
* Input validation

Never display passwords.

A user should only see their own financial records.

---

# 26. DATABASE STRUCTURE

Use these main models.

### User

* name
* email
* password
* createdAt

### Transaction

* userId
* type
* amount
* description
* category
* date
* paymentMethod

### Budget

* userId
* category
* amount
* month

---

# 27. IMPORTANT CALCULATIONS

Implement these calculations correctly.

### Total Income

Sum all income transactions.

### Total Expenses

Sum all expense transactions.

### Savings

Income − Expenses

### Savings Rate

(Savings / Income) × 100

### Budget Usage

(Spent / Budget) × 100

### Remaining Budget

Budget − Spent

Handle zero income safely so the application never displays:

NaN

Infinity

undefined

---

# 28. EMPTY STATES

If the user has no transactions:

Display:

**"No transactions yet."**

"Add your first income or expense to start tracking your finances."

Button:

**Add Transaction**

If there is insufficient data for analytics:

**"Add more transactions to see financial trends."**

---

# 29. USER EXPERIENCE

The complete user flow should be:

Login

↓

Dashboard

↓

View financial summary

↓

Add income/expense

↓

Dashboard updates

↓

Create budget

↓

Track budget usage

↓

Open Analytics

↓

View spending trends

↓

Open Reports

↓

View monthly summary

↓

Logout

This complete flow should work during the NTCC demonstration.

---

# 30. WHAT NOT TO BUILD

Do NOT add these features in the MVP:

* AI chatbot
* Bank account integration
* Real-time banking APIs
* Stock market integration
* Cryptocurrency
* Investment portfolio management
* Tax filing
* Loan management
* Complex financial forecasting
* Cloud synchronization
* Mobile application
* Multi-user financial sharing
* Complex payment processing

These can be mentioned under **Future Scope** in the research paper.

---

# 31. FINAL DEMONSTRATION REQUIREMENT

The application must be easy to demonstrate in approximately 5–10 minutes.

The demonstration should show:

1. Login
2. Dashboard
3. Total income
4. Total expenses
5. Savings
6. Expense chart
7. Add an expense
8. Dashboard automatically updates
9. Create/view a budget
10. View analytics
11. Search a transaction
12. Generate monthly report
13. Logout

Every demonstrated feature must actually work.

Do not create buttons that do nothing.

Do not create fake charts disconnected from transaction data.

Do not use static numbers for dashboard calculations.

The website should clearly demonstrate the central concept of the project:

**"Turning personal financial records into meaningful financial insights through an interactive analytics dashboard."**

---

# 32. FINAL QUALITY REQUIREMENT

Build this as a **simple but complete academic project**, not as an enterprise financial application.

The priority order is:

1. Working functionality
2. Correct financial calculations
3. Data consistency
4. Clean UI
5. Interactive analytics
6. Responsive design
7. Basic security

The final website should be polished enough to show to a college evaluator and demonstrate practically implemented.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/3c2e7c48-6d82-46ab-8de0-87989c521777).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
