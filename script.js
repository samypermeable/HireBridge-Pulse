function setText(id, text) {
    let element = document.getElementById(id);
    if (element != null) {
        element.textContent = text;
    }
}

function setValue(id, value) {
    let element = document.getElementById(id);
    if (element != null) {
        element.value = value;
    }
}

let candidate = {name: "", email: "", degree: "", cgpa: 0, skill: "", resumeName: "", resumeData: ""};
let registered = false;

let jobs = [
    {company: "TechNova", title: "Frontend Developer Intern", salary: 15000, degree: "B.Tech", cgpa: 7, skill: "HTML", status: "Not applied", date: "", time: ""},
    {company: "DataNest", title: "Data Analyst Intern", salary: 18000, degree: "B.Tech", cgpa: 7.5, skill: "Python", status: "Not applied", date: "", time: ""},
    {company: "CloudAxis", title: "Web Developer Intern", salary: 16000, degree: "BCA", cgpa: 6.5, skill: "JavaScript", status: "Not applied", date: "", time: ""},
    {company: "PixelWorks", title: "UI Developer Intern", salary: 17000, degree: "B.Tech", cgpa: 6.5, skill: "HTML", status: "Not applied", date: "", time: ""},
    {company: "QuantLeaf", title: "Python Developer Intern", salary: 22000, degree: "B.Tech", cgpa: 7, skill: "Python", status: "Not applied", date: "", time: ""},
    {company: "Nexora", title: "Frontend Engineer Intern", salary: 20000, degree: "B.Tech", cgpa: 7, skill: "JavaScript", status: "Not applied", date: "", time: ""},
    {company: "CodeHarbor", title: "Web Design Intern", salary: 12000, degree: "BCA", cgpa: 6, skill: "HTML", status: "Not applied", date: "", time: ""},
    {company: "InsightForge", title: "Analytics Intern", salary: 24000, degree: "MCA", cgpa: 7.5, skill: "Python", status: "Not applied", date: "", time: ""}
];

function registerCandidate(buttonId) {
    if (registered) {
        let file = document.getElementById("resume").files[0];
        if (file) {
            uploadResume(file, buttonId);
        } else {
            setText("registerMessage", "Your profile is already registered.");
            if (buttonId == "nextButton") window.location.href = "jobs.html";
        }
        return;
    }
    candidate.name = document.getElementById("candidateName").value.trim();
    candidate.email = document.getElementById("email").value;
    candidate.degree = document.getElementById("degree").value;
    candidate.cgpa = Number(document.getElementById("cgpa").value);
    candidate.skill = document.getElementById("skill").value;
    if (candidate.name == "") {
        setText("registerMessage", "Enter your name.");
        return;
    }
    let file = document.getElementById("resume").files[0];
    if (file) {
        uploadResume(file, buttonId);
    } else {
        finishRegistration(buttonId);
    }
}

function uploadResume(file, buttonId) {
    if (!file.name.toLowerCase().endsWith(".pdf") || file.size > 1048576) {
        setText("registerMessage", "Choose a PDF résumé no larger than 1 MB.");
        return;
    }
    let reader = new FileReader();
    reader.onload = function() {
        if (!reader.result.startsWith("data:application/pdf")) {
            setText("registerMessage", "Choose a valid PDF file.");
            return;
        }
        candidate.resumeName = file.name;
        candidate.resumeData = reader.result;
        finishRegistration(buttonId);
        setText("resumeHint", "Attached: " + file.name);
    };
    reader.onerror = function() {
        setText("registerMessage", "Could not read the résumé. Try again.");
    };
    reader.readAsDataURL(file);
}

function finishRegistration(buttonId) {
    try {
        saveData();
    } catch (error) {
        setText("registerMessage", "Could not save your profile. Try a smaller résumé.");
        return;
    }
    registered = true;
    setText("headerName", candidate.name);
    document.getElementById("signOutButton").hidden = false;
    setText("registerMessage", "Profile registered successfully.");
    if (buttonId == "nextButton") window.location.href = "jobs.html";
}

function viewResume() {
    if (!candidate.resumeData) return;
    let link = document.createElement("a");
    link.href = candidate.resumeData;
    link.download = candidate.resumeName;
    link.click();
    setText("resumeMessage", "Open the downloaded PDF to review the résumé.");
}

function sortJobs() {
    let container = document.getElementById("jobCards");
    if (container == null) return;
    let search = document.getElementById("jobSearch").value.toLowerCase();
    let sort = document.getElementById("jobSort").value;
    let company = document.getElementById("companyFilter").value;
    let eligibility = document.getElementById("eligibilityFilter").value;
    let order = [];
    for (let i = 0; i < jobs.length; i++) order.push(i);
    for (let i = 0; i < order.length; i++) {
        for (let j = i + 1; j < order.length; j++) {
            let a = jobs[order[i]];
            let b = jobs[order[j]];
            if ((sort == "high" && a.salary < b.salary) ||
                (sort == "low" && a.salary > b.salary) ||
                (sort == "cgpa" && a.cgpa > b.cgpa) ||
                (sort == "name" && a.company > b.company)) {
                let temp = order[i];
                order[i] = order[j];
                order[j] = temp;
            }
        }
    }
    let count = 0;
    for (let i = 0; i < order.length; i++) {
        let index = order[i];
        let job = jobs[index];
        let card = document.getElementById("job" + index);
        let eligible = registered && candidate.degree == job.degree && candidate.cgpa >= job.cgpa && candidate.skill == job.skill;
        let matches = (job.title + " " + job.company).toLowerCase().includes(search);
        card.hidden = !matches || (company != "" && company != job.company) || (eligibility == "eligible" && !eligible);
        if (!card.hidden) count++;
        container.appendChild(card);
    }
    setText("jobCount", count + " of " + jobs.length + " jobs" + (eligibility == "eligible" && !registered ? " — register to check eligibility." : ""));
}

function checkEligibility(index) {
    let message = "";
    let eligible = false;
    if (registered == false) {
        message = "Register as a candidate first.";
    } else if (candidate.degree != jobs[index].degree) {
        message = "Required degree: " + jobs[index].degree;
    } else if (candidate.cgpa < jobs[index].cgpa) {
        message = "Minimum CGPA: " + jobs[index].cgpa;
    } else if (candidate.skill != jobs[index].skill) {
        message = "Required skill: " + jobs[index].skill;
    } else {
        message = "You are eligible to apply!";
        eligible = true;
    }
    setText("result" + index, message);
    return eligible;
}

function apply(index) {
    if (jobs[index].status != "Not applied") {
        setText("result" + index, "You have already applied.");
    } else if (checkEligibility(index)) {
        jobs[index].status = "Applied";
        setText("status" + index, "Applied");
        setText("result" + index, "Application submitted successfully.");
        updateDashboard();
        saveData();
    }
}

function bookInterview() {
    let choice = document.getElementById("interviewJob").value;
    if (choice == "") {
        setText("bookingMessage", "Choose an applied job first.");
        return;
    }
    let index = Number(choice);
    let date = document.getElementById("interviewDate").value;
    let time = document.getElementById("interviewTime").value;
    let job = jobs[index];
    if (!registered || !checkEligibility(index) || (job.status != "Applied" && job.status != "Interview Scheduled")) {
        setText("bookingMessage", "You need an active application to book.");
        return;
    }
    for (let i = 0; i < jobs.length; i++) {
        if (i != index && jobs[i].date == date && jobs[i].time == time) {
            setText("bookingMessage", "Choose another slot to avoid a clash.");
            return;
        }
    }
    job.date = date;
    job.time = time;
    job.status = "Interview Scheduled";
    setText("status" + index, job.status);
    setText("slot" + index, date + " at " + time);
    setText("schedule" + index, date + " at " + time);
    setText("bookingMessage", "Interview booked successfully.");
    updateDashboard();
    saveData();
}

function updateStatus() {
    let choice = document.getElementById("adminJob").value;
    if (choice == "") {
        setText("adminMessage", "Choose a scheduled application first.");
        return;
    }
    let index = Number(choice);
    let status = document.getElementById("adminStatus").value;
    if (jobs[index].status != "Interview Scheduled") {
        setText("adminMessage", "Schedule an interview before updating selection.");
        return;
    }
    jobs[index].status = status;
    setText("status" + index, status);
    setText("adminMessage", "Selection status updated.");
    updateDashboard();
    saveData();
}

function updateDashboard() {
    let applications = 0;
    let interviews = 0;
    let selected = 0;
    for (let i = 0; i < jobs.length; i++) {
        if (jobs[i].status != "Not applied") {
            applications = applications + 1;
        }
        if (jobs[i].date != "") {
            interviews = interviews + 1;
        }
        if (jobs[i].status == "Selected") {
            selected = selected + 1;
        }
    }
    setText("applicationCount", applications);
    setText("interviewCount", interviews);
    setText("selectedCount", selected);
    updateVisibleJobs();
}

function updateVisibleJobs() {
    let canBook = false;
    let canSelect = false;
    let hasApplications = false;
    let hasInterviews = false;
    for (let i = 0; i < jobs.length; i++) {
        let applied = registered && jobs[i].status != "Not applied";
        let booked = applied && jobs[i].date != "";
        let eligible = registered && candidate.degree == jobs[i].degree && candidate.cgpa >= jobs[i].cgpa && candidate.skill == jobs[i].skill;
        let available = eligible && (jobs[i].status == "Applied" || jobs[i].status == "Interview Scheduled");
        let scheduled = booked && jobs[i].status == "Interview Scheduled";
        let option = document.getElementById("interviewOption" + i);
        if (option != null) {
            option.hidden = !available;
            option.disabled = !available;
        }
        let adminOption = document.getElementById("adminOption" + i);
        if (adminOption != null) {
            adminOption.hidden = !scheduled;
            adminOption.disabled = !scheduled;
        }
        let row = document.getElementById("scheduleRow" + i);
        if (row != null) {
            row.hidden = !booked;
        }
        let applicationRow = document.getElementById("applicationRow" + i);
        if (applicationRow != null) {
            applicationRow.hidden = !applied;
        }
        if (available) canBook = true;
        if (scheduled) canSelect = true;
        if (applied) hasApplications = true;
        if (booked) hasInterviews = true;
    }
    let bookButton = document.getElementById("bookButton");
    if (bookButton != null) bookButton.disabled = !canBook;
    let adminButton = document.getElementById("adminButton");
    if (adminButton != null) adminButton.disabled = !canSelect;
    let emptySchedule = document.getElementById("emptySchedule");
    if (emptySchedule != null) emptySchedule.hidden = hasInterviews;
    let emptyApplications = document.getElementById("emptyApplications");
    if (emptyApplications != null) emptyApplications.hidden = hasApplications;
    let bookingHint = document.getElementById("bookingHint");
    if (bookingHint != null) bookingHint.hidden = canBook;
    if (!canBook) setValue("interviewJob", "");
    if (!canSelect) setValue("adminJob", "");
}

function saveData() {
    localStorage.setItem("hirebridgeCandidate", JSON.stringify(candidate));
    localStorage.setItem("hirebridgeJobs", JSON.stringify(jobs));
}

function loadData() {
    let savedCandidate = localStorage.getItem("hirebridgeCandidate");
    let savedJobs = localStorage.getItem("hirebridgeJobs");
    if (savedCandidate != null) {
        candidate = JSON.parse(savedCandidate);
        registered = true;
        setText("welcomeName", "Welcome, " + candidate.name + "!");
        setText("headerName", candidate.name);
    let signOutButton = document.getElementById("signOutButton");
    if (signOutButton != null) signOutButton.hidden = false;
        setText("adminCandidate", "Applicant: " + candidate.name);
        setText("adminEmail", candidate.email);
        setText("adminDegree", candidate.degree);
        setText("adminCgpa", candidate.cgpa);
        setText("adminSkill", candidate.skill);
        if (candidate.resumeData) {
            setText("adminResumeName", candidate.resumeName);
            setText("resumeHint", "Attached: " + candidate.resumeName);
            let resumeView = document.getElementById("resumeView");
            if (resumeView != null) resumeView.hidden = false;
        }
        let adminDetails = document.getElementById("adminDetails");
        if (adminDetails != null) adminDetails.hidden = false;
        setValue("candidateName", candidate.name);
        setValue("email", candidate.email);
        setValue("degree", candidate.degree);
        setValue("cgpa", candidate.cgpa);
        setValue("skill", candidate.skill);
        setText("registerMessage", "Your candidate profile is active.");
    }
    if (savedJobs != null) {
        let previousJobs = JSON.parse(savedJobs);
        for (let i = 0; i < jobs.length && i < previousJobs.length; i++) {
            jobs[i].status = previousJobs[i].status;
            jobs[i].date = previousJobs[i].date;
            jobs[i].time = previousJobs[i].time;
        }
        for (let i = 0; i < jobs.length; i++) {
            setText("status" + i, jobs[i].status);
            if (jobs[i].date != "") {
                let slot = jobs[i].date + " at " + jobs[i].time;
                setText("slot" + i, slot);
                setText("schedule" + i, slot);
            }
        }
    }
    updateDashboard();
}


function signOut() {
    if (confirm("Sign out? This will clear your saved profile, applications and interviews.")) {
        localStorage.removeItem("hirebridgeCandidate");
        localStorage.removeItem("hirebridgeJobs");
        window.location.href = "index.html";
    }
}

loadData();
sortJobs();
