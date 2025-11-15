import { supabase } from './supabase';
import * as FileSystem from 'expo-file-system/legacy';
import { calculatePriority } from './priorityCalculator';
import { calculateTimeWeight } from './timeWeight';
import { calculateEquityBoost } from './equityBoost';
import { calculateUpvoteWeight } from './upvoteWeight';
import { calculateReportsWeight } from './reportsWeight';
import { calculateIssuesWeight } from './issuesWeight';

export interface IncidentData {
  title: string;
  thumbnail?: string;
  address: string;
  latitude: number;
  longitude: number;
  userId?: string;
  severity_ai?: number;
  location_importance?: number;
  injured?: boolean;
}

export interface Incident extends IncidentData {
  id: string;
  number_of_reports: number;
  no_of_upvotes: number;
  report_date: string;
  upvoted?: boolean;
  severity?: number;
  priorityScore?: number;
  priorityLevel?: 'Low' | 'Medium' | 'High';
}

// Check if user has already upvoted an incident
async function hasUserUpvoted(userId: string, incidentId: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from('incident_upvotes')
      .select('id')
      .eq('user_id', userId)
      .eq('incident_id', incidentId)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows found
      console.error("Error checking upvote:", error);
    }
    return !!data;
  } catch (err) {
    console.error("Error in hasUserUpvoted:", err);
    return false;
  }
}

// Convert image URI to base64
async function imageUriToBase64(uri: string): Promise<string> {
  try {
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: 'base64',
    });
    return `data:image/jpeg;base64,${base64}`;
  } catch (err) {
    console.error("Error converting image to base64:", err);
    return '';
  }
}

// Get all incidents
export async function getIncidents(userId?: string): Promise<Incident[]> {
  try {
    const { data, error } = await supabase
      .from('incident')
      .select('*')
      .order('report_date', { ascending: false });

    if (error) throw error;
    
    return await Promise.all((data || []).map(async incident => {
      let upvoted = false;
      if (userId) {
        upvoted = await hasUserUpvoted(userId, incident.incident_id);
      }
      
      // Calculate priority if not already set
      let priorityScore = incident.priority_score;
      let priorityLevel = incident.priority_level;
      
      if (!priorityScore) {
        const priority = calculatePriority({
          severity_ai: incident.severity || 5,
          location_importance: incident.location_importance || 5,
          time_weight: incident.time_weight || 1,
          equity_boost: incident.equity_boost || 5,
          upvote_weight: incident.upvote_weight || 1,
        });
        priorityScore = priority.priorityScore;
        priorityLevel = priority.priorityLevel;
      }
      
      return {
        id: incident.incident_id,
        title: incident.title,
        thumbnail: incident.thumbnail,
        address: incident.address,
        latitude: incident.latitude,
        longitude: incident.longitude,
        number_of_reports: incident.number_of_reports,
        no_of_upvotes: incident.no_of_upvotes,
        report_date: incident.report_date,
        upvoted,
        severity: incident.severity,
        priorityScore,
        priorityLevel,
      };
    }));
  } catch (err) {
    console.error("Error in getIncidents:", err);
    throw err;
  }
}

// Create a new incident
export async function createIncident(incident: IncidentData): Promise<Incident> {
  try {
    console.log("Creating incident with data:", incident);
    
    // Convert image to base64 if it's a file URI
    let thumbnailData = incident.thumbnail;
    if (incident.thumbnail && incident.thumbnail.startsWith('file://')) {
      console.log("Converting image to base64...");
      thumbnailData = await imageUriToBase64(incident.thumbnail);
    }
    
    const reportDate = new Date().toISOString();
    const timeWeight = calculateTimeWeight(reportDate); // 1 for new incidents
    const equityBoost = calculateEquityBoost(incident.latitude, incident.longitude);
    
    // Calculate upvote weight (1 upvote for auto-upvote on creation)
    console.log("📊 UPVOTE WEIGHT CALCULATION STEP:");
    console.log(`  Input: upvotes = 1 (auto-upvote on creation)`);
    const upvoteWeight = calculateUpvoteWeight(1);
    console.log(`  Formula: 1 + log10(1 + 1) * 3 = 1 + log10(2) * 3 = 1 + 0.301 * 3 = 1.90`);
    console.log(`  Result: ${upvoteWeight}/10`);
    
    // Calculate reports weight (1 report for the initial report)
    console.log("\n📊 REPORTS WEIGHT CALCULATION STEP:");
    console.log(`  Input: reports = 1 (initial report on creation)`);
    const reportsWeight = calculateReportsWeight(1);
    console.log(`  Formula: 1 + log10(1 + 1) * 3 = 1 + log10(2) * 3 = 1 + 0.301 * 3 = 1.90`);
    console.log(`  Result: ${reportsWeight}/10`);
    
    // Calculate issues weight (1 if user confirmed injury, 0 otherwise)
    const injuryCount = incident.injured ? 1 : 0;
    console.log("\n📊 ISSUES WEIGHT CALCULATION STEP:");
    console.log(`  Input: issues = ${injuryCount} (${incident.injured ? "user confirmed injury" : "no injuries reported"})`);
    const issuesWeight = calculateIssuesWeight(injuryCount);
    if (injuryCount > 0) {
      console.log(`  Formula: 1 + log10(${injuryCount} + 1) * 3 = 1 + log10(2) * 3 = 1 + 0.301 * 3 = 1.90`);
    } else {
      console.log(`  Formula: 1 + log10(0 + 1) * 3 = 1 + log10(1) * 3 = 1 + 0 * 3 = 1.00`);
    }
    console.log(`  Result: ${issuesWeight}/10`);
    
    console.log("\n⏱️ Time Weight: " + timeWeight);
    console.log("⚖️ Equity Boost: " + equityBoost + "/10");
    console.log("⬆️ Upvote Weight: " + upvoteWeight + "/10");
    console.log("📋 Reports Weight: " + reportsWeight + "/10");
    console.log("⚠️ Issues Weight: " + issuesWeight + "/10");
    
    // Calculate priority with actual metrics from database
    const priority = calculatePriority({
      severity_ai: incident.severity_ai || 5, // Default 5 if not provided
      location_importance: incident.location_importance || 5,
      time_weight: timeWeight,
      equity_boost: equityBoost,
      upvote_weight: upvoteWeight,
      reports_weight: reportsWeight,
      num_of_issues: issuesWeight,
    });
    
    console.log(`\n🎯 Priority Score: ${priority.priorityScore}/10 (${priority.priorityLevel})`);
    
    // Log the exact payload being sent to Supabase
    const incidentPayload = {
      title: incident.title,
      thumbnail: thumbnailData ? `[BASE64_IMAGE_${thumbnailData.length}_BYTES]` : null,
      address: incident.address,
      latitude: incident.latitude,
      longitude: incident.longitude,
      number_of_reports: 1,
      no_of_upvotes: 1,
      report_date: reportDate,
      severity: incident.severity_ai || 0,
      location_importance: incident.location_importance || 0,
      time_weight: timeWeight,
      equity_boost: equityBoost,
      upvote_weight: upvoteWeight,
      reports_weight: reportsWeight,
      num_of_issues: injuryCount,
      priority_score: priority.priorityScore,
      priority_level: priority.priorityLevel,
      status: 'not_started',
    };
    
    console.log("\n📤 SUPABASE PAYLOAD (Before Insert):");
    console.log(JSON.stringify(incidentPayload, null, 2));
    
    const { data, error } = await supabase
      .from('incident')
      .insert([
        {
          title: incident.title,
          thumbnail: thumbnailData,
          address: incident.address,
          latitude: incident.latitude,
          longitude: incident.longitude,
          number_of_reports: 1,
          no_of_upvotes: 1,
          report_date: reportDate,
          severity: incident.severity_ai || 0,
          location_importance: Number(incident.location_importance) || 0,
          time_weight: Number(timeWeight),
          equity_boost: Number(equityBoost),
          upvote_weight: Number(upvoteWeight),
          reports_weight: Number(reportsWeight),
          num_of_issues: injuryCount,
          priority_score: Number(priority.priorityScore),
          priority_level: priority.priorityLevel,
          status: 'not_started',
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Supabase insert error:", error);
      console.error("Error details:", error.message, error.details, error.hint);
      throw error;
    }

    console.log("Incident created successfully:", data);
    console.log("Saved time_weight:", data.time_weight);
    console.log("Saved equity_boost:", data.equity_boost);
    console.log("Saved upvote_weight:", data.upvote_weight);
    console.log("Saved reports_weight:", data.reports_weight);
    console.log("Saved num_of_issues:", data.num_of_issues);
    console.log("Saved priority_score:", data.priority_score);
    console.log("Saved priority_level:", data.priority_level);
    
    // ✅ VERIFICATION: Complete breakdown after database save
    console.log("\n✅ DATABASE PERSISTENCE VERIFICATION:");
    console.log("━".repeat(60));
    console.log("📊 ALL METRIC VALUES SAVED TO SUPABASE:");
    console.log(`  ├─ severity_ai (stored as 'severity'): ${data.severity} (normalized: ${data.severity * 2}/10)`);
    console.log(`  ├─ location_importance: ${data.location_importance}/10`);
    console.log(`  ├─ time_weight: ${data.time_weight}/10`);
    console.log(`  ├─ equity_boost: ${data.equity_boost}/10`);
    console.log(`  ├─ upvote_weight: ${data.upvote_weight}/10 (based on ${data.no_of_upvotes} upvotes)`);
    console.log(`  ├─ reports_weight: ${data.reports_weight}/10 (based on ${data.number_of_reports} reports) ✅`);
    console.log(`  ├─ num_of_issues: ${data.num_of_issues} injuries (0 initially, incremented when users confirm injury) ✅`);
    console.log(`  └─ priority_score: ${data.priority_score}/10 (${data.priority_level})`);
    console.log("━".repeat(60));
    console.log(`✅ Incident successfully stored with ID: ${data.incident_id}\n`);
    
    // Auto-upvote if user provided
    if (incident.userId) {
      try {
        await supabase
          .from('incident_upvotes')
          .insert([
            {
              user_id: incident.userId,
              incident_id: data.incident_id,
            }
          ]);
        console.log("Auto-upvote recorded for user");
      } catch (upvoteErr) {
        console.error("Error recording auto-upvote:", upvoteErr);
        // Don't throw, the incident was created successfully
      }
    }

    return {
      id: data.incident_id,
      title: data.title,
      thumbnail: data.thumbnail,
      address: data.address,
      latitude: data.latitude,
      longitude: data.longitude,
      number_of_reports: data.number_of_reports,
      no_of_upvotes: data.no_of_upvotes,
      report_date: data.report_date,
      upvoted: !!incident.userId,
    };
  } catch (err) {
    console.error("Error in createIncident:", err);
    throw err;
  }
}

// Upvote an incident
export async function upvoteIncident(userId: string, incidentId: string): Promise<boolean> {
  try {
    // Check if user has already upvoted
    const alreadyUpvoted = await hasUserUpvoted(userId, incidentId);
    if (alreadyUpvoted) {
      console.log("User has already upvoted this incident");
      return false;
    }

    // Record the upvote in incident_upvotes table
    const { error: upvoteError } = await supabase
      .from('incident_upvotes')
      .insert([
        {
          user_id: userId,
          incident_id: incidentId,
        },
      ]);

    if (upvoteError) throw upvoteError;

    // Get current upvote count
    const { data: incident, error: fetchError } = await supabase
      .from('incident')
      .select('no_of_upvotes')
      .eq('incident_id', incidentId)
      .single();

    if (fetchError) throw fetchError;

    // Increment upvote count
    const { error: updateError } = await supabase
      .from('incident')
      .update({ no_of_upvotes: (incident?.no_of_upvotes || 0) + 1 })
      .eq('incident_id', incidentId);

    if (updateError) throw updateError;

    // Recalculate priority after upvote
    const { data: updatedIncident } = await supabase
      .from('incident')
      .select('*')
      .eq('incident_id', incidentId)
      .single();

    if (updatedIncident) {
      // Calculate new upvote weight based on updated upvote count
      const newUpvoteWeight = calculateUpvoteWeight(updatedIncident.no_of_upvotes);
      
      // Calculate new priority with updated metrics from database
      const priority = calculatePriority({
        severity_ai: updatedIncident.severity || 5,
        location_importance: updatedIncident.location_importance || 5,
        time_weight: updatedIncident.time_weight || 1,
        equity_boost: updatedIncident.equity_boost || 5,
        upvote_weight: newUpvoteWeight,
        reports_weight: updatedIncident.reports_weight || 1,
        num_of_issues: updatedIncident.num_of_issues || 1,
      });

      // Update priority and upvote weight fields
      await supabase
        .from('incident')
        .update({
          priority_score: priority.priorityScore,
          priority_level: priority.priorityLevel,
          upvote_weight: newUpvoteWeight,
        })
        .eq('incident_id', incidentId);

      console.log("Priority and upvote weight recalculated after upvote:", {
        upvoteWeight: newUpvoteWeight,
        priority: priority,
      });
    }
    
    return true;
  } catch (err) {
    console.error("Error in upvoteIncident:", err);
    throw err;
  }
}

// Get single incident
export async function getIncident(incidentId: string): Promise<Incident> {
  const { data, error } = await supabase
    .from('incident')
    .select('*')
    .eq('incident_id', incidentId)
    .single();

  if (error) throw error;
  
  return {
    id: data.incident_id,
    title: data.title,
    thumbnail: data.thumbnail,
    address: data.address,
    latitude: data.latitude,
    longitude: data.longitude,
    number_of_reports: data.number_of_reports,
    no_of_upvotes: data.no_of_upvotes,
    report_date: data.report_date,
  };
}

// Check for nearby duplicate incidents
export async function findNearbyIncident(
  latitude: number,
  longitude: number,
  type: string,
  radiusKm: number = 0.025 // 25 meters default
): Promise<Incident | null> {
  try {
    // Get all incidents
    const { data, error } = await supabase
      .from('incident')
      .select('*');

    if (error) {
      console.error("Supabase error in findNearbyIncident:", error);
      throw error;
    }
    
    if (!data || data.length === 0) return null;

    // Calculate distance for each incident and find closest match
    const EARTH_RADIUS_KM = 6371;
    
    for (const incident of data) {
      // Calculate distance using Haversine formula
      const lat1 = latitude * Math.PI / 180;
      const lat2 = incident.latitude * Math.PI / 180;
      const dLat = (incident.latitude - latitude) * Math.PI / 180;
      const dLng = (incident.longitude - longitude) * Math.PI / 180;
      
      const a = 
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1) * Math.cos(lat2) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2);
      
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distance = EARTH_RADIUS_KM * c;
      
      // Check if within radius
      if (distance <= radiusKm) {
        // Check if same type
        const incidentType = detectIncidentType(incident.title, incident.address);
        const newType = normalizeType(type);
        
        if (incidentType === newType) {
          // Found a duplicate!
          return {
            id: incident.incident_id,
            title: incident.title,
            thumbnail: incident.thumbnail,
            address: incident.address,
            latitude: incident.latitude,
            longitude: incident.longitude,
            number_of_reports: incident.number_of_reports,
            no_of_upvotes: incident.no_of_upvotes,
            report_date: incident.report_date,
            severity: incident.severity,
            priorityScore: incident.priority_score,
            priorityLevel: incident.priority_level,
          };
        }
      }
    }
    
    return null;
  } catch (err) {
    console.error("Error in findNearbyIncident:", err);
    return null;
  }
}

// Helper function to detect incident type from text
function detectIncidentType(title: string, address: string): string {
  const text = `${title} ${address}`.toLowerCase();
  
  if (text.includes('water') || text.includes('leak') || text.includes('pipe') || 
      text.includes('burst') || text.includes('sewage') || text.includes('drain')) {
    return 'water';
  }
  
  if (text.includes('electric') || text.includes('power') || text.includes('cable') || 
      text.includes('wire') || text.includes('pole') || text.includes('transformer')) {
    return 'electricity';
  }
  
  if (text.includes('pothole') || text.includes('road') || text.includes('crack') || 
      text.includes('surface') || text.includes('asphalt')) {
    return 'pothole';
  }
  
  return 'unknown';
}

// Normalize type input
function normalizeType(type: string): string {
  const lower = type.toLowerCase();
  if (lower.includes('water')) return 'water';
  if (lower.includes('electric') || lower.includes('power')) return 'electricity';
  if (lower.includes('pothole') || lower.includes('road')) return 'pothole';
  return lower;
}

// Add report to existing incident
export async function addReportToIncident(userId: string, incidentId: string): Promise<boolean> {
  try {
    // Check if user already reported this
    const alreadyUpvoted = await hasUserUpvoted(userId, incidentId);
    if (alreadyUpvoted) {
      console.log("User has already reported/upvoted this incident");
      return false;
    }

    // Get current incident data
    const { data: incident, error: fetchError } = await supabase
      .from('incident')
      .select('*')
      .eq('incident_id', incidentId)
      .single();

    if (fetchError) throw fetchError;

    // Increment both report count and upvote count
    const { error: updateError } = await supabase
      .from('incident')
      .update({
        number_of_reports: (incident?.number_of_reports || 0) + 1,
        no_of_upvotes: (incident?.no_of_upvotes || 0) + 1,
      })
      .eq('incident_id', incidentId);

    if (updateError) throw updateError;

    // Record the upvote
    const { error: upvoteError } = await supabase
      .from('incident_upvotes')
      .insert([
        {
          user_id: userId,
          incident_id: incidentId,
        },
      ]);

    if (upvoteError) throw upvoteError;

    // Calculate new upvote weight based on updated upvote count
    const newUpvoteWeight = calculateUpvoteWeight((incident.no_of_upvotes || 0) + 1);
    
    // Recalculate priority with new counts using database scores
    const priority = calculatePriority({
      severity_ai: incident.severity || 5,
      location_importance: incident.location_importance || 5,
      time_weight: incident.time_weight || 1,
      equity_boost: incident.equity_boost || 5,
      upvote_weight: newUpvoteWeight,
      reports_weight: incident.reports_weight || 1,
      num_of_issues: incident.num_of_issues || 1,
    });

    await supabase
      .from('incident')
      .update({
        priority_score: priority.priorityScore,
        priority_level: priority.priorityLevel,
        upvote_weight: newUpvoteWeight,
      })
      .eq('incident_id', incidentId);

    console.log("Report added to existing incident, priority recalculated:", priority);
    return true;
  } catch (err) {
    console.error("Error in addReportToIncident:", err);
    throw err;
  }
}
