# Kanpur Civic Management Portal

An AI-powered web application for efficient civic management in Kanpur. The portal allows users to report civic issues, track complaints, book appointments in government hospitals, file police FIRs, and access emergency services.

## Features

- **Civic Complaints**: Report issues related to water supply, sewage, roads, electricity, garbage collection, and other civic amenities.
- **Police FIR**: File police complaints online for theft, fraud, harassment, property damage, and other incidents.
- **Hospital Appointments**: Book appointments at government hospitals in Kanpur, view doctor schedules, and check hospital services.
- **Track Complaints**: Track the status of your complaints, FIRs, and hospital appointments in real-time.
- **Emergency Services**: Access emergency services including police, fire, ambulance, and other essential contacts.
- **Municipality Info**: Find information about municipality services, ward details, announcements, and ongoing projects.
- **Multi-language Support**: Access the portal in English, Hindi, and Bengali.
- **Interactive Map**: Explore Kanpur city map with various filters for hospitals, police stations, active complaints, etc.
- **Statistics Dashboard**: View statistics on complaint resolution, service performance, and more.

## Technology Stack

- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **View Engine**: EJS (Embedded JavaScript)
- **Maps**: Leaflet.js
- **Charts**: Chart.js
- **CSS Framework**: Bootstrap 5
- **Icons**: Font Awesome

## Installation and Setup

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4 or higher)
- npm (v6 or higher)

### Steps

1. Clone the repository:
   ```
   git clone https://github.com/your-username/kanpur-civic-portal.git
   cd kanpur-civic-portal
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Create necessary directories for file uploads:
   ```
   mkdir -p public/uploads/complaints public/uploads/evidence public/images
   ```

4. Set up environment variables by creating a `.env` file:
   ```
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/kanpur_civic_portal
   SESSION_SECRET=your-session-secret
   ```

5. Start MongoDB service (if not already running):
   ```
   mongod
   ```

6. Start the application:
   ```
   npm start
   ```
   
   For development with auto-reload:
   ```
   npm run dev
   ```

7. Open your browser and navigate to `http://localhost:3000`

## Project Structure

```
kanpur-civic-portal/
├── config/           # Configuration files
├── controllers/      # Route controllers
├── models/           # Database models
├── public/           # Static files
│   ├── css/          # CSS files
│   ├── js/           # JavaScript files
│   ├── images/       # Image files
│   └── uploads/      # User uploads
├── routes/           # Express routes
├── utils/            # Utility functions
├── views/            # EJS templates
│   ├── auth/         # Authentication views
│   ├── complaints/   # Complaint views
│   ├── emergency/    # Emergency services views
│   ├── hospitals/    # Hospital views
│   ├── municipality/ # Municipality views
│   ├── police/       # Police views
│   └── tracking/     # Tracking views
├── app.js            # Application entry point
├── package.json      # Project dependencies
└── README.md         # Project documentation
```

## Usage

1. Register an account or log in if you already have an account.
2. Navigate to the desired service from the home page or the navigation menu.
3. Follow the instructions to submit a complaint, book an appointment, file an FIR, etc.
4. Use the tracking feature to check the status of your submissions.
5. Explore the map to find nearby services and view active complaints.
6. Check the statistics dashboard for service performance metrics.

## Running Locally

To run the application locally with a MongoDB database, follow these steps:

1. Make sure MongoDB is installed and running on your machine.
2. Update the `.env` file with your MongoDB connection string.
3. Start the application using `npm start` or `npm run dev`.

## Deployment

The application can be deployed to any Node.js hosting platform like Heroku, Vercel, or DigitalOcean.

### Deploying to Heroku

1. Create a Heroku account and install the Heroku CLI.
2. Log in to Heroku:
   ```
   heroku login
   ```
3. Create a new Heroku app:
   ```
   heroku create kanpur-civic-portal
   ```
4. Add MongoDB add-on:
   ```
   heroku addons:create mongodb
   ```
5. Configure environment variables:
   ```
   heroku config:set SESSION_SECRET=your-session-secret
   ```
6. Push to Heroku:
   ```
   git push heroku main
   ```
7. Open the deployed application:
   ```
   heroku open
   ```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgements

- [Express.js](https://expressjs.com/)
- [MongoDB](https://www.mongodb.com/)
- [Bootstrap](https://getbootstrap.com/)
- [Chart.js](https://www.chartjs.org/)
- [Leaflet.js](https://leafletjs.com/)
- [Font Awesome](https://fontawesome.com/) 