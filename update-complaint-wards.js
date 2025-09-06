const mongoose = require('mongoose');
const Complaint = require('./models/Complaint');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/kanpur_civic_portal', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected for updating complaint ward names'))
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
    // Find all complaints
    const complaints = await Complaint.find();
    console.log(`Found ${complaints.length} complaints to update`);
    
    let updateCount = 0;
    
    // Update each complaint
    for (const complaint of complaints) {
      if (complaint.location && complaint.location.ward && wardMap[complaint.location.ward]) {
        complaint.location.ward = wardMap[complaint.location.ward];
        await complaint.save();
        console.log(`Updated complaint ${complaint._id} ward to: ${complaint.location.ward}`);
        updateCount++;
      } else if (complaint.location && (!complaint.location.ward || complaint.location.ward.startsWith('Ward'))) {
        // If complaint doesn't have a mapped ward name, assign a default one
        // Randomly assign one of the new ward names
        const wardNames = Object.values(wardMap);
        const randomWard = wardNames[Math.floor(Math.random() * wardNames.length)];
        
        complaint.location.ward = randomWard;
        await complaint.save();
        console.log(`Assigned new ward to complaint ${complaint._id}: ${complaint.location.ward}`);
        updateCount++;
      }
    }
    
    console.log(`Updated ${updateCount} complaints with new ward names`);
    mongoose.disconnect();
    console.log('MongoDB disconnected');
  } catch (error) {
    console.error('Error updating complaint ward names:', error);
    process.exit(1);
  }
};

// Run the update
updateWardNames(); 