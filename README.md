# 🛒 Grocery POS System

A modern, lightweight Point of Sale (POS) system designed for small grocery stores. This application uses **Next.js** for the frontend and **Google Sheets** (via Google Apps Script) as a serverless backend/database.

## ✨ Features

- **Point of Sale Interface**: Quick and easy transaction processing (Cash, Transfer, Debt).
- **Debt Tracking**: Manage customer debts and record payments.
- **Customer Management**: Keep track of customer history and outstanding balances.
- **Summary & Analytics**: View daily, weekly, and monthly revenue summaries with interactive charts.
- **Google Sheets Integration**: All data is stored directly in a Google Sheet for easy access and manual editing.
- **Pin Security**: Simple PIN-based access control for transactions.

## 🛠 Tech Stack

- **Frontend**: [Next.js](https://nextjs.org/) (App Router), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS](https://tailwindcss.com/)
- **Backend/DB**: [Google Apps Script](https://www.google.com/script/start/) & [Google Sheets](https://www.google.com/sheets/about/)
- **Styling**: [Lucide React](https://lucide.dev/) for icons, Modern Glassmorphism UI.

## 🚀 Getting Started

### 1. Google Apps Script Setup

1. Create a new Google Sheet.
2. Go to **Extensions > Apps Script**.
3. Copy the code from `google-apps-script/Code.gs` and paste it into the script editor.
4. Replace `SPREADSHEET_ID` in the script with your Google Sheet ID (found in the URL).
5. Deploy the script as a **Web App**:
   - Execute as: `Me`
   - Who has access: `Anyone`
6. Copy the **Web App URL**. You'll need this for your environment variables.
7. (Optional) Run the `setupSheets` function once to initialize the headers.

### 2. Frontend Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd Grocery_store
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables:
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_GAS_URL=https://script.google.com/macros/s/.../exec
   NEXT_PUBLIC_APP_PIN=1234
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📁 Project Structure

```text
├── google-apps-script/
│   └── Code.gs          # Backend logic for Google Sheets
├── src/
│   ├── app/             # Next.js App Router pages
│   ├── components/      # UI Components
│   ├── lib/             # API services and utilities
│   └── types/           # TypeScript definitions
├── public/              # Static assets
└── tailwind.config.ts   # Styling configuration
```

## 🔒 Security

This app uses a simple `NEXT_PUBLIC_APP_PIN` for transaction confirmation. Note that this is a basic security measure intended for small-scale operations and should be enhanced if used in a sensitive environment.

## 🤝 Contributing

Feel free to open issues or pull requests if you have suggestions for improvements!

---
Made with ❤️ for local businesses.
