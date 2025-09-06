const mongoose = require('mongoose');

// Statistics Schema
const StatisticsSchema = new mongoose.Schema({
  // Complaints statistics
  complaints: {
    total: {
      type: Number,
      default: 0
    },
    pending: {
      type: Number,
      default: 0
    },
    inProgress: {
      type: Number,
      default: 0
    },
    resolved: {
      type: Number,
      default: 0
    },
    avgResolutionTime: {
      type: Number, // in hours
      default: 0
    },
    byCategory: {
      type: Map,
      of: Number,
      default: new Map()
    },
    byWard: {
      type: Map,
      of: Number,
      default: new Map()
    }
  },
  
  // FIR statistics
  firs: {
    total: {
      type: Number,
      default: 0
    },
    registered: {
      type: Number,
      default: 0
    },
    underInvestigation: {
      type: Number,
      default: 0
    },
    closed: {
      type: Number,
      default: 0
    },
    cancelled: {
      type: Number,
      default: 0
    },
    avgClosureTime: {
      type: Number, // in hours
      default: 0
    },
    byType: {
      type: Map,
      of: Number,
      default: new Map()
    },
    byStation: {
      type: Map,
      of: Number,
      default: new Map()
    }
  },
  
  // Hospital appointment statistics
  appointments: {
    total: {
      type: Number,
      default: 0
    },
    scheduled: {
      type: Number,
      default: 0
    },
    completed: {
      type: Number,
      default: 0
    },
    cancelled: {
      type: Number,
      default: 0
    },
    avgWaitTime: {
      type: Number, // in hours
      default: 0
    },
    byHospital: {
      type: Map,
      of: Number,
      default: new Map()
    },
    byDepartment: {
      type: Map,
      of: Number,
      default: new Map()
    }
  },
  
  // Monthly trends data (last 6 months)
  monthlyTrends: [{
    month: {
      type: String,
      required: true
    },
    year: {
      type: Number,
      required: true
    },
    complaints: {
      type: Number,
      default: 0
    },
    firs: {
      type: Number,
      default: 0
    },
    appointments: {
      type: Number,
      default: 0
    }
  }],
  
  // When statistics were last updated
  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

// Static method to update statistics
StatisticsSchema.statics.updateStatistics = async function() {
  const Complaint = mongoose.model('Complaint');
  const Fir = mongoose.model('Fir');
  const Appointment = mongoose.model('Appointment');
  
  // Get complaints statistics
  const totalComplaints = await Complaint.countDocuments();
  const pendingComplaints = await Complaint.countDocuments({ status: 'pending' });
  const inProgressComplaints = await Complaint.countDocuments({ status: 'in-progress' });
  const resolvedComplaints = await Complaint.countDocuments({ status: 'resolved' });
  
  // Get complaint categories
  const complaintCategories = await Complaint.aggregate([
    { $group: { _id: '$type', count: { $sum: 1 } } }
  ]);
  
  // Calculate avg resolution time
  const resolvedComplaintsWithTime = await Complaint.find({ 
    status: 'resolved',
    resolvedAt: { $exists: true }
  });
  
  let totalResolutionTime = 0;
  resolvedComplaintsWithTime.forEach(complaint => {
    const createdAt = new Date(complaint.createdAt);
    const resolvedAt = new Date(complaint.resolvedAt);
    const diffTime = Math.abs(resolvedAt - createdAt);
    const diffHours = diffTime / (1000 * 60 * 60);
    totalResolutionTime += diffHours;
  });
  
  const avgResolutionTime = resolvedComplaintsWithTime.length > 0 
    ? totalResolutionTime / resolvedComplaintsWithTime.length 
    : 0;
  
  // Process complaint categories into Map
  const categoryMap = new Map();
  complaintCategories.forEach(cat => {
    categoryMap.set(cat._id, cat.count);
  });
  
  // Get FIR statistics
  const totalFirs = await Fir.countDocuments();
  const registeredFirs = await Fir.countDocuments({ status: 'registered' });
  const underInvestigationFirs = await Fir.countDocuments({ status: 'under-investigation' });
  const closedFirs = await Fir.countDocuments({ status: 'closed' });
  const cancelledFirs = await Fir.countDocuments({ status: 'cancelled' });
  
  // Get FIR types
  const firTypes = await Fir.aggregate([
    { $group: { _id: '$incidentType', count: { $sum: 1 } } }
  ]);
  
  // Get FIR stations
  const firStations = await Fir.aggregate([
    { $group: { _id: '$policeStation', count: { $sum: 1 } } }
  ]);
  
  // Process FIR data into Maps
  const typeMap = new Map();
  firTypes.forEach(type => {
    typeMap.set(type._id, type.count);
  });
  
  const stationMap = new Map();
  firStations.forEach(station => {
    stationMap.set(station._id, station.count);
  });
  
  // Get appointment statistics
  const totalAppointments = await Appointment.countDocuments();
  const scheduledAppointments = await Appointment.countDocuments({ status: 'scheduled' });
  const completedAppointments = await Appointment.countDocuments({ status: 'completed' });
  const cancelledAppointments = await Appointment.countDocuments({ status: 'cancelled' });
  
  // Get appointment hospitals
  const appointmentHospitals = await Appointment.aggregate([
    { $group: { _id: '$hospital', count: { $sum: 1 } } }
  ]);
  
  // Get appointment departments
  const appointmentDepartments = await Appointment.aggregate([
    { $group: { _id: '$department', count: { $sum: 1 } } }
  ]);
  
  // Process appointment data into Maps
  const hospitalMap = new Map();
  appointmentHospitals.forEach(hospital => {
    hospitalMap.set(hospital._id, hospital.count);
  });
  
  const departmentMap = new Map();
  appointmentDepartments.forEach(dept => {
    departmentMap.set(dept._id, dept.count);
  });
  
  // Get monthly trends
  const monthlyTrends = [];
  const currentDate = new Date();
  
  // Generate last 6 months
  for (let i = 0; i < 6; i++) {
    const date = new Date(currentDate);
    date.setMonth(date.getMonth() - i);
    
    const month = date.toLocaleString('default', { month: 'short' });
    const year = date.getFullYear();
    const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
    const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    
    const monthlyComplaints = await Complaint.countDocuments({
      createdAt: { $gte: monthStart, $lte: monthEnd }
    });
    
    const monthlyFirs = await Fir.countDocuments({
      createdAt: { $gte: monthStart, $lte: monthEnd }
    });
    
    const monthlyAppointments = await Appointment.countDocuments({
      createdAt: { $gte: monthStart, $lte: monthEnd }
    });
    
    monthlyTrends.push({
      month,
      year,
      complaints: monthlyComplaints,
      firs: monthlyFirs,
      appointments: monthlyAppointments
    });
  }
  
  // Update or create statistics
  const stats = await this.findOne({});
  
  if (stats) {
    stats.complaints.total = totalComplaints;
    stats.complaints.pending = pendingComplaints;
    stats.complaints.inProgress = inProgressComplaints;
    stats.complaints.resolved = resolvedComplaints;
    stats.complaints.avgResolutionTime = avgResolutionTime;
    stats.complaints.byCategory = categoryMap;
    
    stats.firs.total = totalFirs;
    stats.firs.registered = registeredFirs;
    stats.firs.underInvestigation = underInvestigationFirs;
    stats.firs.closed = closedFirs;
    stats.firs.cancelled = cancelledFirs;
    stats.firs.byType = typeMap;
    stats.firs.byStation = stationMap;
    
    stats.appointments.total = totalAppointments;
    stats.appointments.scheduled = scheduledAppointments;
    stats.appointments.completed = completedAppointments;
    stats.appointments.cancelled = cancelledAppointments;
    stats.appointments.byHospital = hospitalMap;
    stats.appointments.byDepartment = departmentMap;
    
    stats.monthlyTrends = monthlyTrends;
    stats.lastUpdated = new Date();
    
    await stats.save();
    return stats;
  } else {
    return this.create({
      complaints: {
        total: totalComplaints,
        pending: pendingComplaints,
        inProgress: inProgressComplaints,
        resolved: resolvedComplaints,
        avgResolutionTime,
        byCategory: categoryMap
      },
      firs: {
        total: totalFirs,
        registered: registeredFirs,
        underInvestigation: underInvestigationFirs,
        closed: closedFirs,
        cancelled: cancelledFirs,
        byType: typeMap,
        byStation: stationMap
      },
      appointments: {
        total: totalAppointments,
        scheduled: scheduledAppointments,
        completed: completedAppointments,
        cancelled: cancelledAppointments,
        byHospital: hospitalMap,
        byDepartment: departmentMap
      },
      monthlyTrends,
      lastUpdated: new Date()
    });
  }
};

const Statistics = mongoose.model('Statistics', StatisticsSchema);

module.exports = Statistics; 