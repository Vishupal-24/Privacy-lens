# PrivacyLens - De-Identification Risk Analysis Dashboard

PrivacyLens is a Next.js application designed to help data custodians, such as National Statistical Offices (NSOs), assess and mitigate privacy risks in their de-identified datasets. It provides an interactive, AI-powered workbench to simulate linkage attacks, measure privacy metrics, and receive expert recommendations for enhancing data protection.

## How to Download This Project to Your PC

To get the code from this development environment onto your computer, you need to use a version control system like **Git**. The process involves first setting up a repository on a service like GitHub and then "cloning" (downloading) it.

### Step 1: Create a GitHub Repository

1.  Go to [GitHub.com](https://github.com) and log in or create an account.
2.  Click the **"New"** button to create a new repository.
3.  Give your repository a name (e.g., `privacylens-project`) and click **"Create repository"**. Do not initialize it with a README or .gitignore file.
4.  GitHub will show you a page with a URL that looks like this: `https://github.com/your-username/privacylens-project.git`. **Copy this URL.**

### Step 2: Push Your Code from This Environment to GitHub

From within this development environment's terminal, you would run the following commands to send the code to your new GitHub repository.

```bash
# Initialize a new Git repository in this project
git init -b main

# Add all the files to be tracked by Git
git add .

# Make your first commit (a snapshot of the code)
git commit -m "Initial commit"

# Link your project to the remote GitHub repository you created
git remote add origin https://github.com/your-username/privacylens-project.git

# Push the code from this environment to GitHub
git push -u origin main
```
_Note: Replace the URL with the one you copied from your GitHub repository._

### Step 3: Clone (Download) the Code to Your PC

Now that your code is on GitHub, you can download it to your computer. Open a terminal **on your PC** and run the following command:

```bash
git clone https://github.com/your-username/privacylens-project.git
cd privacylens-project
```

You now have the complete project on your computer!

---

## Getting Started (Running on Your PC)

Once you have downloaded the code using the steps above, follow these instructions to run it:

1.  **Install Dependencies**

    Once you are in the project directory on your PC, install all the necessary dependencies using npm.

    ```bash
    npm install
    ```

2.  **Set Up Environment Variables**

    Create a new file named `.env` in the root of your project directory. This file will hold your secret API key for the Google Gemini AI model. Add the following line to it:

    ```
    GEMINI_API_KEY=YOUR_API_KEY_HERE
    ```

    You can obtain an API key from Google AI Studio.

3.  **Run the Development Server**

    Now you can start the Next.js development server.

    ```bash
    npm run dev
    ```

The application should now be running locally. You can view it by opening [http://localhost:3000](http://localhost:3000) in your web browser.

## Tech Stack

*   **Framework**: Next.js with React
*   **AI Backend**: Google's Genkit with the Gemini model
*   **UI**: ShadCN UI Components & Tailwind CSS
*   **Fonts**: Inter and Source Code Pro
