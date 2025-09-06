const mongoose = require('mongoose');
const Hospital = require('./models/Hospital');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/kanpur_civic_portal', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected for updating ward names'))
.catch(err => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

// Map old ward names to new ward names
const wardMap = {
  'Ward 1': 'Civil Lines',
  'Ward 2': 'Arya Nagar',
  'Ward 3': 'Swaroop Nagar',
  'Ward 4': 'Kidwai Nagar',
  'Ward 5': 'Govind Nagar'
};

// Function to update ward names
const updateWardNames = async () => {
  try {
    // Find all hospitals
    const hospitals = await Hospital.find();
    console.log(`Found ${hospitals.length} hospitals to update`);
    
    let updateCount = 0;
    
    // Update each hospital
    for (const hospital of hospitals) {
      if (hospital.ward && wardMap[hospital.ward]) {
        hospital.ward = wardMap[hospital.ward];
        await hospital.save();
        console.log(`Updated ${hospital.name} ward to: ${hospital.ward}`);
        updateCount++;
      } else {
        // If hospital doesn't have a mapped ward name, assign a default one
        if (!hospital.ward || hospital.ward.startsWith('Ward')) {
          // Randomly assign one of the new ward names
          const wardNames = Object.values(wardMap);
          const randomWard = wardNames[Math.floor(Math.random() * wardNames.length)];
          
          hospital.ward = randomWard;
          await hospital.save();
          console.log(`Assigned new ward to ${hospital.name}: ${hospital.ward}`);
          updateCount++;
        }
      }
    }
    
    console.log(`Updated ${updateCount} hospitals with new ward names`);
    mongoose.disconnect();
    console.log('MongoDB disconnected');
  } catch (error) {
    console.error('Error updating ward names:', error);
    process.exit(1);
  }
};

// Run the update
updateWardNames(); 