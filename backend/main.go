package main

import (
	"encoding/json"
	"log"
	"net/http"
	"strconv"
	"strings"
	"sync"
	"time"
)

const allowedOrigin = "http://localhost:5173"

type Report struct {
	ID                  int              `json:"id"`
	Title               string           `json:"title"`
	Category            string           `json:"category"`
	InfrastructureClass string           `json:"infrastructureClass"`
	Description         string           `json:"description"`
	Location            Location         `json:"location"`
	Severity            string           `json:"severity"`
	ReportedUrgency     string           `json:"reportedUrgency"`
	PriorityScore       int              `json:"priorityScore"`
	Status              string           `json:"status"`
	Department          string           `json:"department"`
	AI                  AIClassification `json:"ai"`
	Timeline            []TimelineEvent  `json:"timeline"`
	CreatedAt           string           `json:"createdAt"`
	UpdatedAt           string           `json:"updatedAt"`
}

type Location struct {
	Name      string  `json:"name"`
	Region    string  `json:"region"`
	Latitude  float64 `json:"latitude"`
	Longitude float64 `json:"longitude"`
}

type AIClassification struct {
	DetectedIssueType   string `json:"detectedIssueType"`
	EstimatedSeverity   string `json:"estimatedSeverity"`
	Confidence          int    `json:"confidence"`
	SuggestedDepartment string `json:"suggestedDepartment"`
	ReviewNote          string `json:"reviewNote"`
}

type TimelineEvent struct {
	Stage     string `json:"stage"`
	Label     string `json:"label"`
	Active    bool   `json:"active"`
	Timestamp string `json:"timestamp"`
}

type HeatmapZone struct {
	ID                int    `json:"id"`
	Name              string `json:"name"`
	Region            string `json:"region"`
	MainIssue         string `json:"mainIssue"`
	Reports           int    `json:"reports"`
	PriorityScore     int    `json:"priorityScore"`
	Risk              string `json:"risk"`
	Department        string `json:"department"`
	RecommendedAction string `json:"recommendedAction"`
	Concern           string `json:"concern"`
	UnresolvedPercent int    `json:"unresolvedPercent"`
}

type CreateReportRequest struct {
	Title           string  `json:"title"`
	Category        string  `json:"category"`
	Description     string  `json:"description"`
	LocationName    string  `json:"locationName"`
	Region          string  `json:"region"`
	Latitude        float64 `json:"latitude"`
	Longitude       float64 `json:"longitude"`
	ReportedUrgency string  `json:"reportedUrgency"`
}

type UpdateStatusRequest struct {
	Status string `json:"status"`
}

type ReportFilters struct {
	Category   string `json:"category"`
	Severity   string `json:"severity"`
	Status     string `json:"status"`
	Region     string `json:"region"`
	Department string `json:"department"`
	Search     string `json:"search"`
}

type AnalyticsSummary struct {
	TotalReportsAnalysed  int `json:"totalReportsAnalysed"`
	HighRiskZones         int `json:"highRiskZones"`
	FloodingHotspots      int `json:"floodingHotspots"`
	AveragePriorityScore  int `json:"averagePriorityScore"`
	ResolvedIssuesPercent int `json:"resolvedIssuesPercent"`
}

type AnalyticsFilters struct {
	TimePeriod string `json:"timePeriod"`
	IssueType  string `json:"issueType"`
	Region     string `json:"region"`
}

type ChartDataPoint struct {
	Label string `json:"label"`
	Value int    `json:"value"`
}

type HeatmapMethodology struct {
	Title   string   `json:"title"`
	Formula string   `json:"formula"`
	Factors []string `json:"factors"`
	Note    string   `json:"note"`
}

type HeatmapCharts struct {
	ReportsByCategory    []ChartDataPoint `json:"reportsByCategory"`
	SeverityDistribution []ChartDataPoint `json:"severityDistribution"`
	MonthlyTrend         []ChartDataPoint `json:"monthlyTrend"`
	DepartmentWorkload   []ChartDataPoint `json:"departmentWorkload"`
}

type HeatmapAnalyticsResponse struct {
	Summary     AnalyticsSummary   `json:"summary"`
	Filters     AnalyticsFilters   `json:"filters"`
	RiskZones   []HeatmapZone      `json:"riskZones"`
	Charts      HeatmapCharts      `json:"charts"`
	Insights    []string           `json:"insights"`
	Methodology HeatmapMethodology `json:"methodology"`
}

type DemoUser struct {
	ID        int    `json:"id"`
	Name      string `json:"name"`
	Email     string `json:"email"`
	Role      string `json:"role"`
	Region    string `json:"region"`
	AuthType  string `json:"authType"`
	CreatedAt string `json:"createdAt"`
}

type AuthResponse struct {
	Message string   `json:"message"`
	Token   string   `json:"token"`
	User    DemoUser `json:"user"`
}

type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
	Role     string `json:"role"`
}

type SignUpRequest struct {
	FullName        string `json:"fullName"`
	Email           string `json:"email"`
	Password        string `json:"password"`
	ConfirmPassword string `json:"confirmPassword"`
	Role            string `json:"role"`
	Region          string `json:"region"`
	AgreeTerms      bool   `json:"agreeTerms"`
}

type GoogleDemoRequest struct {
	Email  string `json:"email"`
	Name   string `json:"name"`
	Role   string `json:"role"`
	Region string `json:"region"`
}

var (
	reports = []Report{
		{
			ID:                  1,
			Title:               "Pothole on Aktau city centre junction",
			Category:            "Pothole",
			InfrastructureClass: "Road surface defect",
			Description:         "Citizen report indicates a surface defect affecting turning movement near a busy central junction.",
			Location:            Location{Name: "Aktau city centre junction", Region: "Aktau", Latitude: 43.6532, Longitude: 51.1975},
			Severity:            "High Risk",
			ReportedUrgency:     "Urgent",
			PriorityScore:       88,
			Status:              "Engineering Review",
			Department:          "Road Maintenance",
			AI:                  AIClassification{DetectedIssueType: "Pothole", EstimatedSeverity: "High Risk", Confidence: 86, SuggestedDepartment: "Road Maintenance", ReviewNote: "Surface defect may affect vehicle stability and turning comfort."},
			Timeline:            buildTimeline("Engineering Review"),
			CreatedAt:           "2026-06-03T09:20:00+05:00",
			UpdatedAt:           "2026-06-03T12:45:00+05:00",
		},
		{
			ID:                  2,
			Title:               "Road surface defects on Caspian waterfront road",
			Category:            "Pothole",
			InfrastructureClass: "Road surface defect",
			Description:         "Repeated surface deterioration reported along the coastal traffic corridor near the waterfront.",
			Location:            Location{Name: "Caspian waterfront road", Region: "Aktau", Latitude: 43.6356, Longitude: 51.1584},
			Severity:            "High Risk",
			ReportedUrgency:     "High",
			PriorityScore:       86,
			Status:              "In Progress",
			Department:          "Road Maintenance",
			AI:                  AIClassification{DetectedIssueType: "Road surface defect", EstimatedSeverity: "High Risk", Confidence: 84, SuggestedDepartment: "Road Maintenance", ReviewNote: "Coastal corridor requires inspection for repeated pavement deterioration."},
			Timeline:            buildTimeline("In Progress"),
			CreatedAt:           "2026-06-02T15:10:00+05:00",
			UpdatedAt:           "2026-06-04T10:05:00+05:00",
		},
		{
			ID:                  3,
			Title:               "Broken traffic light at 12th microdistrict junction",
			Category:            "Broken traffic light",
			InfrastructureClass: "Signal fault",
			Description:         "Signal timing fault reported near pedestrian movement and local access roads.",
			Location:            Location{Name: "12th microdistrict junction", Region: "Aktau", Latitude: 43.6661, Longitude: 51.1768},
			Severity:            "High Risk",
			ReportedUrgency:     "Urgent",
			PriorityScore:       92,
			Status:              "Reported",
			Department:          "Traffic Management",
			AI:                  AIClassification{DetectedIssueType: "Broken traffic light", EstimatedSeverity: "High Risk", Confidence: 89, SuggestedDepartment: "Traffic Management", ReviewNote: "Signal fault may disrupt junction flow and pedestrian crossing reliability."},
			Timeline:            buildTimeline("Reported"),
			CreatedAt:           "2026-06-05T08:15:00+05:00",
			UpdatedAt:           "2026-06-05T08:15:00+05:00",
		},
		{
			ID:                  4,
			Title:               "Damaged road sign on 14th microdistrict residential road",
			Category:            "Damaged road sign",
			InfrastructureClass: "Transport asset damage",
			Description:         "Damaged directional sign reported on a residential road with school and local traffic.",
			Location:            Location{Name: "14th microdistrict residential road", Region: "Aktau", Latitude: 43.6754, Longitude: 51.1682},
			Severity:            "Medium Risk",
			ReportedUrgency:     "Normal",
			PriorityScore:       64,
			Status:              "Engineering Review",
			Department:          "Transport Authority",
			AI:                  AIClassification{DetectedIssueType: "Damaged road sign", EstimatedSeverity: "Medium Risk", Confidence: 81, SuggestedDepartment: "Transport Authority", ReviewNote: "Transport asset visibility should be verified during field review."},
			Timeline:            buildTimeline("Engineering Review"),
			CreatedAt:           "2026-06-01T11:35:00+05:00",
			UpdatedAt:           "2026-06-03T09:00:00+05:00",
		},
		{
			ID:                  5,
			Title:               "Flooding near Aktau underpass area",
			Category:            "Flooding",
			InfrastructureClass: "Drainage risk zone",
			Description:         "Standing water reported after rainfall near an underpass and local road connection.",
			Location:            Location{Name: "Aktau underpass area", Region: "Aktau", Latitude: 43.6489, Longitude: 51.2187},
			Severity:            "Medium Risk",
			ReportedUrgency:     "High",
			PriorityScore:       73,
			Status:              "In Progress",
			Department:          "Drainage / Utilities",
			AI:                  AIClassification{DetectedIssueType: "Flooding", EstimatedSeverity: "Medium Risk", Confidence: 87, SuggestedDepartment: "Drainage / Utilities", ReviewNote: "Standing water suggests drainage capacity or inlet condition should be reviewed."},
			Timeline:            buildTimeline("In Progress"),
			CreatedAt:           "2026-06-02T18:30:00+05:00",
			UpdatedAt:           "2026-06-04T13:20:00+05:00",
		},
		{
			ID:                  6,
			Title:               "Drainage risk on Munaily district road",
			Category:            "Flooding",
			InfrastructureClass: "Drainage risk zone",
			Description:         "Multiple reports describe water accumulation on a district road serving residential traffic.",
			Location:            Location{Name: "Munaily district road", Region: "Munaily", Latitude: 43.7008, Longitude: 51.3042},
			Severity:            "High Risk",
			ReportedUrgency:     "Urgent",
			PriorityScore:       81,
			Status:              "Reported",
			Department:          "Drainage / Utilities",
			AI:                  AIClassification{DetectedIssueType: "Flooding", EstimatedSeverity: "High Risk", Confidence: 85, SuggestedDepartment: "Drainage / Utilities", ReviewNote: "Repeated reports indicate possible surface water management pressure."},
			Timeline:            buildTimeline("Reported"),
			CreatedAt:           "2026-06-06T07:40:00+05:00",
			UpdatedAt:           "2026-06-06T07:40:00+05:00",
		},
		{
			ID:                  7,
			Title:               "Repeated road deterioration on Zhanaozen road corridor",
			Category:            "Pothole",
			InfrastructureClass: "Road surface defect",
			Description:         "Regional road corridor has repeated reports of pavement wear and rough vehicle movement.",
			Location:            Location{Name: "Zhanaozen road corridor", Region: "Zhanaozen", Latitude: 43.3412, Longitude: 52.8619},
			Severity:            "Medium Risk",
			ReportedUrgency:     "Normal",
			PriorityScore:       69,
			Status:              "Resolved",
			Department:          "Road Maintenance",
			AI:                  AIClassification{DetectedIssueType: "Pothole", EstimatedSeverity: "Medium Risk", Confidence: 82, SuggestedDepartment: "Road Maintenance", ReviewNote: "Road deterioration is suitable for maintenance prioritisation review."},
			Timeline:            buildTimeline("Resolved"),
			CreatedAt:           "2026-05-29T14:00:00+05:00",
			UpdatedAt:           "2026-06-05T16:30:00+05:00",
		},
		{
			ID:                  8,
			Title:               "Poor road marking on Shetpe road section",
			Category:            "Poor road marking",
			InfrastructureClass: "Road visibility issue",
			Description:         "Lane markings are difficult to read on a regional section used by night-time traffic.",
			Location:            Location{Name: "Shetpe road section", Region: "Shetpe", Latitude: 44.1694, Longitude: 52.1161},
			Severity:            "Medium Risk",
			ReportedUrgency:     "Normal",
			PriorityScore:       68,
			Status:              "Engineering Review",
			Department:          "Transport Authority",
			AI:                  AIClassification{DetectedIssueType: "Poor road marking", EstimatedSeverity: "Medium Risk", Confidence: 79, SuggestedDepartment: "Transport Authority", ReviewNote: "Visibility-related reports may affect lane discipline and night-time safety."},
			Timeline:            buildTimeline("Engineering Review"),
			CreatedAt:           "2026-06-01T20:15:00+05:00",
			UpdatedAt:           "2026-06-03T10:25:00+05:00",
		},
		{
			ID:                  9,
			Title:               "Dangerous crossing on Bautino coastal road",
			Category:            "Dangerous junction",
			InfrastructureClass: "Traffic safety hotspot",
			Description:         "Crossing point near coastal road access has repeated safety reports and damaged nearby signage.",
			Location:            Location{Name: "Bautino coastal road", Region: "Bautino", Latitude: 44.5446, Longitude: 50.2458},
			Severity:            "Low Risk",
			ReportedUrgency:     "Low",
			PriorityScore:       48,
			Status:              "Reported",
			Department:          "Road Safety Team",
			AI:                  AIClassification{DetectedIssueType: "Dangerous junction", EstimatedSeverity: "Low Risk", Confidence: 76, SuggestedDepartment: "Road Safety Team", ReviewNote: "Safety concern should be monitored and verified against repeated report patterns."},
			Timeline:            buildTimeline("Reported"),
			CreatedAt:           "2026-06-04T17:50:00+05:00",
			UpdatedAt:           "2026-06-04T17:50:00+05:00",
		},
	}
	heatmapZones = []HeatmapZone{
		{ID: 1, Name: "Aktau city centre junction", Region: "Aktau", MainIssue: "Traffic safety hotspot", Reports: 34, PriorityScore: 92, Risk: "High", Department: "Road Safety Team", RecommendedAction: "Immediate engineering review", Concern: "Repeated safety reports around junction movement and pedestrian crossing points", UnresolvedPercent: 41},
		{ID: 2, Name: "Caspian waterfront road", Region: "Aktau", MainIssue: "Road surface defects", Reports: 27, PriorityScore: 86, Risk: "High", Department: "Road Maintenance", RecommendedAction: "Surface inspection and repair planning", Concern: "Repeated surface deterioration along coastal traffic corridor", UnresolvedPercent: 35},
		{ID: 3, Name: "Munaily district road", Region: "Munaily", MainIssue: "Drainage risk zone", Reports: 22, PriorityScore: 81, Risk: "High", Department: "Drainage / Utilities", RecommendedAction: "Drainage capacity assessment", Concern: "Standing water reports suggest local surface water management pressure", UnresolvedPercent: 47},
		{ID: 4, Name: "Zhanaozen road corridor", Region: "Zhanaozen", MainIssue: "Repeated road deterioration", Reports: 19, PriorityScore: 78, Risk: "Medium", Department: "Road Maintenance", RecommendedAction: "Maintenance prioritisation", Concern: "Repeated road deterioration on regional traffic route", UnresolvedPercent: 32},
		{ID: 5, Name: "Shetpe road section", Region: "Shetpe", MainIssue: "Poor road marking and visibility", Reports: 14, PriorityScore: 68, Risk: "Medium", Department: "Transport Authority", RecommendedAction: "Standard maintenance queue", Concern: "Visibility-related reports may affect night-time road safety", UnresolvedPercent: 26},
		{ID: 6, Name: "Bautino coastal road", Region: "Bautino", MainIssue: "Transport asset damage", Reports: 11, PriorityScore: 57, Risk: "Low / Medium", Department: "Transport Authority", RecommendedAction: "Asset inspection", Concern: "Damaged signage and coastal road asset wear", UnresolvedPercent: 21},
	}
	reportsMu    sync.RWMutex
	nextReportID = 10
)

func main() {
	mux := http.NewServeMux()

	mux.HandleFunc("/", rootHandler)
	mux.HandleFunc("/api/health", healthHandler)
	mux.HandleFunc("/api/reports", reportsHandler)
	mux.HandleFunc("/api/reports/", reportByIDHandler)
	mux.HandleFunc("/api/analytics/heatmap", heatmapAnalyticsHandler)
	mux.HandleFunc("/api/auth/", authHandler)

	handler := loggingMiddleware(corsMiddleware(mux))

	log.Println("Civitra backend running on http://localhost:8080")
	if err := http.ListenAndServe(":8080", handler); err != nil {
		log.Fatal(err)
	}
}

func rootHandler(w http.ResponseWriter, r *http.Request) {
	if r.URL.Path != "/" {
		writeError(w, http.StatusNotFound, "route not found")
		return
	}

	if r.Method != http.MethodGet {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	writeJSON(w, http.StatusOK, map[string]string{
		"message": "Civitra Go backend is running",
		"api":     "/api/health",
	})
}

func healthHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	reportsMu.RLock()
	demoReports := len(reports)
	demoHeatmapZones := len(heatmapZones)
	reportsMu.RUnlock()

	writeJSON(w, http.StatusOK, map[string]any{
		"status":           "ok",
		"service":          "civitra-backend",
		"version":          "0.1.0",
		"timestamp":        time.Now().Format(time.RFC3339),
		"demoReports":      demoReports,
		"demoHeatmapZones": demoHeatmapZones,
	})
}

func heatmapAnalyticsHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	filters := parseHeatmapFilters(r)
	analytics := buildHeatmapAnalytics(filters)

	writeJSON(w, http.StatusOK, analytics)
}

func parseHeatmapFilters(r *http.Request) AnalyticsFilters {
	query := r.URL.Query()

	filters := AnalyticsFilters{
		TimePeriod: strings.TrimSpace(query.Get("timePeriod")),
		IssueType:  strings.TrimSpace(query.Get("issueType")),
		Region:     strings.TrimSpace(query.Get("region")),
	}

	if filters.TimePeriod == "" {
		filters.TimePeriod = "Last 6 months"
	}
	if filters.IssueType == "" {
		filters.IssueType = "All issue types"
	}
	if filters.Region == "" {
		filters.Region = "All Mangystau"
	}

	return filters
}

func buildHeatmapAnalytics(filters AnalyticsFilters) HeatmapAnalyticsResponse {
	zones := listHeatmapZones()
	filteredZones := filterHeatmapZonesByRegion(zones, filters.Region)

	return HeatmapAnalyticsResponse{
		Summary: AnalyticsSummary{
			TotalReportsAnalysed:  248,
			HighRiskZones:         12,
			FloodingHotspots:      6,
			AveragePriorityScore:  74,
			ResolvedIssuesPercent: 89,
		},
		Filters:   filters,
		RiskZones: filteredZones,
		Charts:    buildHeatmapCharts(),
		Insights: []string{
			"Repeated road surface defects are concentrated near high-traffic corridors and coastal routes.",
			"Drainage reports suggest capacity pressure near underpasses and low-lying residential roads.",
			"Traffic safety hotspots cluster near junctions, crossings, and school zones.",
			"Maintenance prioritisation should focus on repeated high-score zones before isolated low-risk issues.",
		},
		Methodology: buildHeatmapMethodology(),
	}
}

func listHeatmapZones() []HeatmapZone {
	reportsMu.RLock()
	defer reportsMu.RUnlock()

	zones := make([]HeatmapZone, len(heatmapZones))
	copy(zones, heatmapZones)
	return zones
}

func filterHeatmapZonesByRegion(zones []HeatmapZone, region string) []HeatmapZone {
	if region == "" || equalsIgnoreCase(region, "All Mangystau") {
		return zones
	}

	filteredZones := make([]HeatmapZone, 0, len(zones))
	for _, zone := range zones {
		if equalsIgnoreCase(zone.Region, region) {
			filteredZones = append(filteredZones, zone)
		}
	}

	return filteredZones
}

func buildHeatmapCharts() HeatmapCharts {
	return HeatmapCharts{
		ReportsByCategory: []ChartDataPoint{
			{Label: "Potholes", Value: 68},
			{Label: "Flooding", Value: 42},
			{Label: "Traffic lights", Value: 31},
			{Label: "Road signs", Value: 27},
			{Label: "Road markings", Value: 36},
			{Label: "Dangerous junctions", Value: 44},
		},
		SeverityDistribution: []ChartDataPoint{
			{Label: "Low Risk", Value: 52},
			{Label: "Medium Risk", Value: 124},
			{Label: "High Risk", Value: 72},
		},
		MonthlyTrend: []ChartDataPoint{
			{Label: "Jan", Value: 28},
			{Label: "Feb", Value: 34},
			{Label: "Mar", Value: 39},
			{Label: "Apr", Value: 46},
			{Label: "May", Value: 48},
			{Label: "Jun", Value: 53},
		},
		DepartmentWorkload: []ChartDataPoint{
			{Label: "Road Maintenance", Value: 92},
			{Label: "Drainage / Utilities", Value: 45},
			{Label: "Traffic Management", Value: 34},
			{Label: "Transport Authority", Value: 29},
			{Label: "Road Safety Team", Value: 48},
		},
	}
}

func buildHeatmapMethodology() HeatmapMethodology {
	return HeatmapMethodology{
		Title:   "How Civitra estimates infrastructure risk",
		Formula: "Priority Score = Severity x Repetition x Traffic Risk x Time Unresolved",
		Factors: []string{"Severity", "Repetition", "Traffic risk", "Time unresolved"},
		Note:    "This frontend demo shows how engineering prioritisation could work. In a real system, Civitra would use verified reports, inspection history, traffic volume, and asset condition data.",
	}
}

// This is demo authentication for frontend integration only.
// No passwords are stored and no real authentication is performed.
func authHandler(w http.ResponseWriter, r *http.Request) {
	path := strings.TrimPrefix(r.URL.Path, "/api/auth/")

	switch path {
	case "login":
		handleDemoLogin(w, r)
	case "signup":
		handleDemoSignUp(w, r)
	case "google-demo":
		handleGoogleDemo(w, r)
	default:
		writeError(w, http.StatusNotFound, "route not found")
	}
}

func handleDemoLogin(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	var request LoginRequest
	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	email := strings.TrimSpace(request.Email)
	if email == "" {
		writeError(w, http.StatusBadRequest, "email is required")
		return
	}
	if strings.TrimSpace(request.Password) == "" {
		writeError(w, http.StatusBadRequest, "password is required")
		return
	}

	role := defaultString(request.Role, "Citizen")
	if !isValidRole(role) {
		writeError(w, http.StatusBadRequest, "invalid role")
		return
	}

	user := buildDemoUser(1, "Demo Civitra User", email, role, "All Mangystau Region", "email-demo")
	writeJSON(w, http.StatusOK, AuthResponse{
		Message: "demo login successful",
		Token:   buildDemoToken("login"),
		User:    user,
	})
}

func handleDemoSignUp(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	var request SignUpRequest
	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	fullName := strings.TrimSpace(request.FullName)
	email := strings.TrimSpace(request.Email)
	password := strings.TrimSpace(request.Password)
	confirmPassword := strings.TrimSpace(request.ConfirmPassword)
	role := strings.TrimSpace(request.Role)
	region := strings.TrimSpace(request.Region)

	if fullName == "" {
		writeError(w, http.StatusBadRequest, "fullName is required")
		return
	}
	if email == "" {
		writeError(w, http.StatusBadRequest, "email is required")
		return
	}
	if password == "" {
		writeError(w, http.StatusBadRequest, "password is required")
		return
	}
	if confirmPassword == "" {
		writeError(w, http.StatusBadRequest, "confirmPassword is required")
		return
	}
	if password != confirmPassword {
		writeError(w, http.StatusBadRequest, "passwords must match")
		return
	}
	if !request.AgreeTerms {
		writeError(w, http.StatusBadRequest, "agreeTerms must be true")
		return
	}
	if !isValidRole(role) {
		writeError(w, http.StatusBadRequest, "invalid role")
		return
	}
	if !isValidRegion(region) {
		writeError(w, http.StatusBadRequest, "invalid region")
		return
	}

	user := buildDemoUser(2, fullName, email, role, region, "signup-demo")
	writeJSON(w, http.StatusCreated, AuthResponse{
		Message: "demo account created",
		Token:   buildDemoToken("signup"),
		User:    user,
	})
}

func handleGoogleDemo(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	var request GoogleDemoRequest
	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	email := defaultString(request.Email, "google-demo@civitra.kz")
	name := defaultString(request.Name, "Google Demo User")
	role := defaultString(request.Role, "Citizen")
	region := defaultString(request.Region, "All Mangystau Region")

	if !isValidRole(role) {
		writeError(w, http.StatusBadRequest, "invalid role")
		return
	}
	if !isValidRegion(region) {
		writeError(w, http.StatusBadRequest, "invalid region")
		return
	}

	user := buildDemoUser(3, name, email, role, region, "google-demo")
	writeJSON(w, http.StatusOK, AuthResponse{
		Message: "google demo sign-in successful",
		Token:   buildDemoToken("google"),
		User:    user,
	})
}

func isValidRole(role string) bool {
	switch role {
	case "Citizen", "Moderator", "City Engineer", "Department Admin":
		return true
	default:
		return false
	}
}

func isValidRegion(region string) bool {
	switch region {
	case "Aktau", "Munaily", "Zhanaozen", "Shetpe", "Bautino", "All Mangystau Region":
		return true
	default:
		return false
	}
}

func defaultString(value string, fallback string) string {
	value = strings.TrimSpace(value)
	if value == "" {
		return fallback
	}

	return value
}

func buildDemoToken(authType string) string {
	switch authType {
	case "login":
		return "demo-token-login"
	case "signup":
		return "demo-token-signup"
	case "google":
		return "demo-token-google"
	default:
		return "demo-token"
	}
}

func buildDemoUser(id int, name string, email string, role string, region string, authType string) DemoUser {
	return DemoUser{
		ID:        id,
		Name:      defaultString(name, "Demo Civitra User"),
		Email:     defaultString(email, "demo@civitra.kz"),
		Role:      defaultString(role, "Citizen"),
		Region:    defaultString(region, "All Mangystau Region"),
		AuthType:  defaultString(authType, "demo"),
		CreatedAt: time.Now().Format(time.RFC3339),
	}
}

func reportsHandler(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		filters := parseReportFilters(r)
		allReports := listReports()
		filteredReports := filterReports(allReports, filters)

		writeJSON(w, http.StatusOK, map[string]any{
			"count":   len(filteredReports),
			"total":   len(allReports),
			"filters": filters,
			"reports": filteredReports,
		})
	case http.MethodPost:
		createReportHandler(w, r)
	default:
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
	}
}

func parseReportFilters(r *http.Request) ReportFilters {
	query := r.URL.Query()

	return ReportFilters{
		Category:   strings.TrimSpace(query.Get("category")),
		Severity:   strings.TrimSpace(query.Get("severity")),
		Status:     strings.TrimSpace(query.Get("status")),
		Region:     strings.TrimSpace(query.Get("region")),
		Department: strings.TrimSpace(query.Get("department")),
		Search:     strings.TrimSpace(query.Get("search")),
	}
}

func filterReports(allReports []Report, filters ReportFilters) []Report {
	filteredReports := make([]Report, 0, len(allReports))

	for _, report := range allReports {
		if filters.Category != "" && !equalsIgnoreCase(report.Category, filters.Category) {
			continue
		}
		if filters.Severity != "" && !equalsIgnoreCase(report.Severity, filters.Severity) {
			continue
		}
		if filters.Status != "" && !equalsIgnoreCase(report.Status, filters.Status) {
			continue
		}
		if filters.Region != "" && !equalsIgnoreCase(report.Location.Region, filters.Region) {
			continue
		}
		if filters.Department != "" && !equalsIgnoreCase(report.Department, filters.Department) {
			continue
		}
		if filters.Search != "" && !reportMatchesSearch(report, filters.Search) {
			continue
		}

		filteredReports = append(filteredReports, report)
	}

	return filteredReports
}

func reportMatchesSearch(report Report, search string) bool {
	return containsIgnoreCase(report.Title, search) ||
		containsIgnoreCase(report.Category, search) ||
		containsIgnoreCase(report.InfrastructureClass, search) ||
		containsIgnoreCase(report.Description, search) ||
		containsIgnoreCase(report.Location.Name, search) ||
		containsIgnoreCase(report.Location.Region, search) ||
		containsIgnoreCase(report.Department, search) ||
		containsIgnoreCase(report.Status, search) ||
		containsIgnoreCase(report.Severity, search) ||
		containsIgnoreCase(report.AI.DetectedIssueType, search) ||
		containsIgnoreCase(report.AI.SuggestedDepartment, search)
}

func containsIgnoreCase(value string, search string) bool {
	return strings.Contains(strings.ToLower(value), strings.ToLower(search))
}

func equalsIgnoreCase(a string, b string) bool {
	return strings.EqualFold(a, b)
}

func reportByIDHandler(w http.ResponseWriter, r *http.Request) {
	path := strings.TrimPrefix(r.URL.Path, "/api/reports/")
	parts := strings.Split(path, "/")

	if len(parts) == 2 && parts[1] == "status" {
		updateReportStatusHandler(w, r, parts[0])
		return
	}

	if len(parts) != 1 {
		writeError(w, http.StatusNotFound, "route not found")
		return
	}

	if r.Method != http.MethodGet {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	id, err := strconv.Atoi(parts[0])
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid report id")
		return
	}

	report, found := getReportByID(id)
	if !found {
		writeError(w, http.StatusNotFound, "report not found")
		return
	}

	writeJSON(w, http.StatusOK, map[string]Report{
		"report": report,
	})
}

func updateReportStatusHandler(w http.ResponseWriter, r *http.Request, idText string) {
	if r.Method != http.MethodPatch {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	id, err := strconv.Atoi(idText)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid report id")
		return
	}

	var request UpdateStatusRequest
	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if !isValidStatus(request.Status) {
		writeError(w, http.StatusBadRequest, "invalid status")
		return
	}

	report, found := updateReportStatus(id, request.Status)
	if !found {
		writeError(w, http.StatusNotFound, "report not found")
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"message": "report status updated",
		"report":  report,
	})
}

func createReportHandler(w http.ResponseWriter, r *http.Request) {
	var request CreateReportRequest
	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}

	if message := validateCreateReportRequest(request); message != "" {
		writeError(w, http.StatusBadRequest, message)
		return
	}

	locationName := strings.TrimSpace(request.LocationName)
	region := strings.TrimSpace(request.Region)
	if region == "" {
		region = "Aktau"
	}

	latitude := request.Latitude
	if latitude == 0 {
		latitude = 43.6532
	}

	longitude := request.Longitude
	if longitude == 0 {
		longitude = 51.1975
	}

	title := strings.TrimSpace(request.Title)
	if title == "" {
		title = request.Category + " reported near " + locationName
	}

	infrastructureClass, department, score, severity, confidence, reviewNote := classifyReport(request.Category, request.ReportedUrgency)
	now := time.Now().Format(time.RFC3339)

	report := Report{
		Title:               title,
		Category:            request.Category,
		InfrastructureClass: infrastructureClass,
		Description:         strings.TrimSpace(request.Description),
		Location:            Location{Name: locationName, Region: region, Latitude: latitude, Longitude: longitude},
		Severity:            severity,
		ReportedUrgency:     request.ReportedUrgency,
		PriorityScore:       score,
		Status:              "Reported",
		Department:          department,
		AI: AIClassification{
			DetectedIssueType:   request.Category,
			EstimatedSeverity:   severity,
			Confidence:          confidence,
			SuggestedDepartment: department,
			ReviewNote:          reviewNote,
		},
		Timeline:  buildTimeline("Reported"),
		CreatedAt: now,
		UpdatedAt: now,
	}

	createdReport := addReport(report)

	writeJSON(w, http.StatusCreated, map[string]any{
		"message": "report created",
		"report":  createdReport,
	})
}

func validateCreateReportRequest(request CreateReportRequest) string {
	if strings.TrimSpace(request.Category) == "" {
		return "category is required"
	}
	if !isSupportedCategory(request.Category) {
		return "category is not supported"
	}
	if strings.TrimSpace(request.Description) == "" {
		return "description is required"
	}
	if strings.TrimSpace(request.LocationName) == "" {
		return "locationName is required"
	}
	if strings.TrimSpace(request.ReportedUrgency) == "" {
		return "reportedUrgency is required"
	}
	if !isSupportedUrgency(request.ReportedUrgency) {
		return "reportedUrgency must be Low, Medium, or High"
	}

	return ""
}

func isSupportedCategory(category string) bool {
	switch category {
	case "Pothole", "Flooding", "Broken traffic light", "Damaged road sign", "Poor road marking", "Dangerous junction":
		return true
	default:
		return false
	}
}

func isSupportedUrgency(urgency string) bool {
	switch urgency {
	case "Low", "Medium", "High":
		return true
	default:
		return false
	}
}

func isValidStatus(status string) bool {
	switch status {
	case "Reported", "Engineering Review", "In Progress", "Resolved":
		return true
	default:
		return false
	}
}

func classifyReport(category string, urgency string) (infrastructureClass string, department string, score int, severity string, confidence int, reviewNote string) {
	switch category {
	case "Pothole":
		infrastructureClass = "Road surface defect"
		department = "Road Maintenance"
		score = 62
		confidence = 84
	case "Flooding":
		infrastructureClass = "Drainage risk zone"
		department = "Drainage / Utilities"
		score = 78
		confidence = 86
	case "Broken traffic light":
		infrastructureClass = "Signal fault"
		department = "Traffic Management"
		score = 84
		confidence = 89
	case "Damaged road sign":
		infrastructureClass = "Transport asset damage"
		department = "Transport Authority"
		score = 56
		confidence = 81
	case "Poor road marking":
		infrastructureClass = "Road visibility issue"
		department = "Transport Authority"
		score = 58
		confidence = 79
	case "Dangerous junction":
		infrastructureClass = "Traffic safety hotspot"
		department = "Road Safety Team"
		score = 88
		confidence = 89
	}

	switch urgency {
	case "Low":
		score -= 10
	case "High":
		score += 10
	}

	if score < 35 {
		score = 35
	}
	if score > 98 {
		score = 98
	}

	switch {
	case score >= 75:
		severity = "High Risk"
	case score >= 55:
		severity = "Medium Risk"
	default:
		severity = "Low Risk"
	}

	switch {
	case score >= 80:
		reviewNote = "Immediate engineering review recommended."
	case score >= 60:
		reviewNote = "Engineering review required."
	default:
		reviewNote = "Standard maintenance queue."
	}

	return infrastructureClass, department, score, severity, confidence, reviewNote
}

func listReports() []Report {
	reportsMu.RLock()
	defer reportsMu.RUnlock()

	reportList := make([]Report, len(reports))
	copy(reportList, reports)
	return reportList
}

func getReportByID(id int) (Report, bool) {
	reportsMu.RLock()
	defer reportsMu.RUnlock()

	for _, report := range reports {
		if report.ID == id {
			return report, true
		}
	}

	return Report{}, false
}

func addReport(report Report) Report {
	reportsMu.Lock()
	defer reportsMu.Unlock()

	report.ID = nextReportID
	nextReportID++
	reports = append(reports, report)
	return report
}

func updateReportStatus(id int, status string) (Report, bool) {
	reportsMu.Lock()
	defer reportsMu.Unlock()

	for index := range reports {
		if reports[index].ID == id {
			reports[index].Status = status
			reports[index].Timeline = buildTimeline(status)
			reports[index].UpdatedAt = time.Now().Format(time.RFC3339)
			return reports[index], true
		}
	}

	return Report{}, false
}

func buildTimeline(status string) []TimelineEvent {
	stages := []TimelineEvent{
		{Stage: "Reported", Label: "Citizen report received", Timestamp: "2026-06-01T09:00:00+05:00"},
		{Stage: "Engineering Review", Label: "Issue classified and routed", Timestamp: "2026-06-01T12:00:00+05:00"},
		{Stage: "In Progress", Label: "Department repair or inspection underway", Timestamp: "2026-06-02T10:00:00+05:00"},
		{Stage: "Resolved", Label: "Issue marked as completed", Timestamp: "2026-06-05T16:00:00+05:00"},
	}

	activeUntil := 0
	switch status {
	case "Engineering Review":
		activeUntil = 1
	case "In Progress":
		activeUntil = 2
	case "Resolved":
		activeUntil = 3
	}

	for index := range stages {
		stages[index].Active = index <= activeUntil
		if !stages[index].Active {
			stages[index].Timestamp = "Pending / Demo"
		}
	}

	return stages
}

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", allowedOrigin)
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		next.ServeHTTP(w, r)
	})
}

func loggingMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		next.ServeHTTP(w, r)
		log.Printf("%s %s %s", r.Method, r.URL.Path, time.Since(start))
	})
}

func writeJSON(w http.ResponseWriter, status int, data any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)

	if err := json.NewEncoder(w).Encode(data); err != nil {
		log.Printf("failed to write JSON response: %v", err)
	}
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{
		"error": message,
	})
}
