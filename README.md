# MANTIS

## Team Name
Solo Liv

## Team Members
- Angellina Joyce Paul

## Project Overview
MANTIS is an AI-powered product support marketplace that connects customers with product information, company-uploaded documents, and an intelligent diagnostic assistant. The platform helps users discover products, review company documentation, and get guided troubleshooting support using AI.

This solution is designed to improve product support accessibility by combining:
- a searchable marketplace of products,
- role-based company and customer access,
- AI-assisted troubleshooting grounded in uploaded manuals and PDFs,
- a clean, modern user interface for both customers and companies.

## Problem Statement
Traditional product support often relies on scattered documentation, slow responses, and limited access to reliable troubleshooting guidance. MANTIS solves this by centralizing product knowledge and making it available through an intelligent assistant.

## Features and Functionality
1. Secure Authentication
   - JWT-based login and registration
   - Role-based access for customers and companies

2. Product Marketplace
   - Search by product name, category, or description
   - Browse product cards and view full product details

3. Company Dashboard
   - Add new products
   - Upload product images and supporting documents
   - View analytics for products, documents, reviews, and tickets

4. AI Diagnostic Assistant
   - Uses uploaded manuals and PDFs as context
   - Provides guided troubleshooting suggestions
   - Helps users diagnose product issues step by step

5. Reviews, Tickets, and Analytics
   - Customers can leave ratings and reviews
   - Companies can create and monitor support tickets
   - Dashboard shows quick product and support insights

## Tech Stack Used
Frontend
- React
- Vite
- React Router
- Axios

Backend
- Node.js
- Express.js
- MongoDB + Mongoose
- JWT authentication
- Multer for file uploads
- PDF parsing
- Groq AI API for chat responses
- MOSS for semantic document search and retrieval

## Project Structure
- frontend/ - React application and user interface
- backend/ - Express server, APIs, and database logic
- backend/routes/ - auth, products, chat, and ticket routes
- backend/models/ - Mongoose models for users, products, and tickets
- backend/uploads/ - uploaded documents and images
- images/ - screenshots for the project demo

## Setup and Installation Instructions
### 1. Clone the repository
```bash
git clone <repository-url>
cd mantis-app
```

### 2. Install backend dependencies
```bash
cd backend
npm install
```

### 3. Create environment variables
Create a `.env` file in the `backend/` folder with the following values:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
GROQ_API_KEY=your_groq_api_key
```

### 4. Install frontend dependencies
```bash
cd ../frontend
npm install
```

### 5. Run the application
Start the backend:
```bash
cd backend
node server.js
```

Start the frontend in another terminal:
```bash
cd frontend
npm run dev
```

The frontend will usually run at:
```text
http://localhost:5173
```

The backend API will run at:
```text
http://localhost:5000
```

## Usage Guide
1. Register as a customer or company user.
2. Log in to access the marketplace.
3. Browse products or search by category/name.
4. Open a product page to review details and uploaded documents.
5. Use the AI assistant to ask troubleshooting questions based on product manuals.
6. If you are a company user, go to the dashboard to add products and upload support documents.

## Screenshots
Below are sample screenshots from the current project:

### 1. Landing Page / Marketplace
![Marketplace Landing Page](images/Landingpage_Marketplace.PNG)

### 2. Login Page
![Login Page](images/Login.PNG)

### 3. Registration Page
![Register Page](images/Register.PNG)

### 4. AI Assistant Chat Page
![AI Assistant Chat](images/assistantchat.PNG)

### 5. Product Review Section
![Reviews and Ratings](images/Review.PNG)

### 6. Company Dashboard and Support Ticket Flow
![Add Product and Ticket Upload](images/AddProduct.PNG)
![Ticket and Upload View](images/ticket_upload.PNG)

## Why This Solution Is Valuable
- Reduces time spent searching for support information
- Gives users faster access to product-specific guidance
- Helps companies organize product documents in one place
- Uses AI to make troubleshooting more interactive and useful
- Powered by MOSS for intelligent document retrieval from uploaded manuals

## Implemented Improvements
- Added product ratings and reviews for customer feedback
- Improved the product detail page with a review submission form
- Added support tickets for issue tracking
- Added a simple analytics dashboard for companies
- Added screenshot assets for presentation and judging

## Future Improvements
- Add real-time chat support
- Improve AI accuracy with richer document indexing
- Expand analytics with charts and trends

## Additional Information
This project demonstrates:
- Full-stack development capability
- AI integration in a practical use case
- User-friendly interface design
- Secure authentication and role-based access
- Scalable architecture for product support and knowledge sharing

## Conclusion
MANTIS combines marketplace functionality, product documentation, and AI-based support assistance into one practical solution aimed at improving customer support experiences and making product guidance more accessible.
