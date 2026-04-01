# FreshCart Checkout Observability

This project demonstrates distributed tracing and monitoring of a Node.js Express API using OpenTelemetry (OTel) and the Elastic Stack.

## Prerequisites
* Node.js (v18+)
* An Elastic Cloud deployment (APM Server & Kibana)

## Setup Instructions (Under 10 Minutes)

1. **Clone the repository:**
   git clone <YOUR_GITHUB_REPO_LINK>
   cd <YOUR_FOLDER_NAME>

2. **Install Dependencies:**
   npm install

3. **Environment Setup:**
   Create a `.env` file in the root directory and add your Elastic APM credentials:
   ELASTIC_APM_SERVER_URL="your_apm_server_url_here"
   ELASTIC_APM_SECRET_TOKEN="your_secret_token_here"

4. **Run the Application:**
   npm start
   
*Note: The server runs on port 8080 and includes a built-in traffic generator that intentionally causes a 10% failure rate to trigger Kibana alerts.*