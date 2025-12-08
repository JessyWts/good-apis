// express.d.ts or similar declaration file

// This re-opens the 'express' module definition
declare namespace Express {
  // This extends the default Request interface
  export interface Request {
    // Add the missing 'id' property with its expected type (e.g., string)
    id?: string; // Use '?' if the property is optional or might not always be set
  }
}
