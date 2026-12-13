
// =====================================
// POLICYPRO - JAVASCRIPT
// =====================================

// DATA STORAGE

let policyHolders = JSON.parse(localStorage.getItem("holders")) || [];
let policies = JSON.parse(localStorage.getItem("policies")) || [];
let premiums = JSON.parse(localStorage.getItem("premiums")) || [];
let claims = JSON.parse(localStorage.getItem("claims")) || [];
// Remove policies without a valid policy holder
policies = policies.filter(p =>
    policyHolders.some(h => h.id === p.holderId)
);

localStorage.setItem("policies", JSON.stringify(policies));
let communications = JSON.parse(localStorage.getItem("communications")) || [];

function saveData() {
    localStorage.setItem("holders", JSON.stringify(policyHolders));
    localStorage.setItem("policies", JSON.stringify(policies));
    localStorage.setItem("premiums", JSON.stringify(premiums));
    localStorage.setItem("claims", JSON.stringify(claims));
    localStorage.setItem("communications", JSON.stringify(communications));
}

// DASHBOARD

function updateDashboard() {
    document.getElementById("totalHolders").textContent = policyHolders.length;

    document.getElementById("activePolicies").textContent =
        policies.filter(p => p.status === "Active").length;

    let total = premiums.reduce((sum, p) => sum + Number(p.amount), 0);

    document.getElementById("totalPremium").textContent =
        "₹" + total.toLocaleString("en-IN");

    document.getElementById("pendingClaims").textContent =
        claims.filter(c => c.status === "Pending").length;
}

// REGISTER POLICY HOLDER

document.getElementById("holderForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let holder = {
        id: Date.now(),
        name: document.getElementById("holderName").value,
        email: document.getElementById("holderEmail").value,
        phone: document.getElementById("holderPhone").value,
        address: document.getElementById("holderAddress").value,
        dob: document.getElementById("holderDob").value,
        gender: document.getElementById("holderGender").value,
        nominee: document.getElementById("nominee").value,
        relation: document.getElementById("nomineeRelation").value,
        occupation: document.getElementById("occupation").value,
        income: document.getElementById("income").value
    };

    policyHolders.push(holder);
    saveData();

    this.reset();
    renderHolders();
    updateDashboard();
    alert("Policy Holder Registered Successfully!");
});

// DISPLAY HOLDERS

function renderHolders() {
    let table = document.getElementById("holderTable");

    table.innerHTML = "";

    policyHolders.forEach(holder => {
        table.innerHTML += `
            <tr>
                <td>${holder.id}</td>
                <td>${holder.name}</td>
                <td>${holder.email}</td>
                <td>${holder.phone}</td>
                <td>
                    <button onclick="viewHolder(${holder.id})">View</button>
                    <button onclick="deleteHolder(${holder.id})">Delete</button>
                </td>
            </tr>
        `;
    });

    let options = '<option value="">Select Policy Holder</option>';

    policyHolders.forEach(holder => {
        options += `<option value="${holder.id}">${holder.name}</option>`;
    });

    document.getElementById("policyHolder").innerHTML = options;
    document.getElementById("communicationHolder").innerHTML = options;
}

// SEARCH HOLDERS

document.getElementById("searchHolder").addEventListener("input", function() {
    let search = this.value.toLowerCase();

    document.querySelectorAll("#holderTable tr").forEach(row => {
        row.style.display = row.textContent.toLowerCase().includes(search)
            ? ""
            : "none";
    });
});

// FILTER HOLDERS BY POLICY TYPE

document.getElementById("filterPolicy").addEventListener("change", function() {
    let selected = this.value;

    document.querySelectorAll("#holderTable tr").forEach(row => {
        let holderId = Number(row.cells[0].textContent);
        let holderPolicies = policies.filter(p => p.holderId === holderId);

        row.style.display =
            !selected || holderPolicies.some(p => p.type === selected)
                ? ""
                : "none";
    });
});

// HOLDER DETAILS

function viewHolder(id) {
    let holder = policyHolders.find(h => h.id === id);

    if (!holder) return;

    document.getElementById("holderDetails").innerHTML = `
        <h3>${holder.name}</h3>
        <p>Email: ${holder.email}</p>
        <p>Phone: ${holder.phone}</p>
        <p>Address: ${holder.address}</p>
        <p>Date of Birth: ${holder.dob}</p>
        <p>Gender: ${holder.gender}</p>
        <p>Nominee: ${holder.nominee}</p>
        <p>Relationship: ${holder.relation}</p>
        <p>Occupation: ${holder.occupation}</p>
        <p>Annual Income: ₹${holder.income}</p>
        <h4>Policies</h4>
        ${policies.filter(p => p.holderId === id)
            .map(p => `<p>${p.type} - ${p.status}</p>`).join("")}
    `;
}

// DELETE HOLDER

function deleteHolder(id) {
    if (!confirm("Are you sure you want to delete this holder?")) return;

    if (policies.some(p => p.holderId === id)) {
        alert("This holder has policies. Delete those policies first.");
        return;
    }

    policyHolders = policyHolders.filter(h => h.id !== id);

    saveData();
    renderHolders();
    updateDashboard();
}

// ISSUE POLICY

document.getElementById("policyForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let policy = {
        id: Date.now(),
        holderId: Number(document.getElementById("policyHolder").value),
        type: document.getElementById("policyType").value,
        premium: Number(document.getElementById("premiumAmount").value),
        term: Number(document.getElementById("policyTerm").value),
        sumAssured: Number(document.getElementById("sumAssured").value),
        frequency: document.getElementById("paymentFrequency").value,
        startDate: document.getElementById("startDate").value,
        status: "Active"
    };

    policies.push(policy);

    saveData();
    renderPolicies();
    updateDashboard();

    this.reset();
    alert("Policy Issued Successfully!");
});

// DISPLAY POLICIES

function renderPolicies() {
    let options = '<option value="">Select Policy</option>';

    policies.forEach(policy => {
        let holder = policyHolders.find(h => h.id === policy.holderId);

        options += `
            <option value="${policy.id}">
                Policy #${policy.id} - ${holder ? holder.name : "Unknown"}
            </option>
        `;
    });

    document.getElementById("premiumPolicy").innerHTML = options;
    document.getElementById("claimPolicy").innerHTML = options;

    let renewalHTML = "";

    policies.forEach(policy => {
        let holder = policyHolders.find(h => h.id === policy.holderId);

        renewalHTML += `
            <p>
                ${holder ? holder.name : "Unknown"} -
                ${policy.type} -
                ${policy.startDate}
                <span>${policy.status}</span>
            </p>
        `;
    });

    document.getElementById("renewalList").innerHTML =
        renewalHTML || "No renewal records available.";
}

// COLLECT PREMIUM

document.getElementById("premiumForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let premium = {
        id: Date.now(),
        policyId: Number(document.getElementById("premiumPolicy").value),
        amount: Number(document.getElementById("paidAmount").value),
        date: document.getElementById("paymentDate").value,
        method: document.getElementById("paymentMethod").value
    };

    premiums.push(premium);

    saveData();
    renderPremiums();
    updateDashboard();

    this.reset();
    alert("Premium Collected Successfully!");
});

// PREMIUM HISTORY

function renderPremiums() {
    let history = document.getElementById("premiumHistory");

    history.innerHTML = premiums.map(p => `
        <p>
            Receipt #${p.id} |
            ₹${p.amount.toLocaleString("en-IN")} |
            ${p.date} |
            ${p.method}
        </p>
    `).join("") || "No premium payments available.";
}

// CLAIM PROCESSING

document.getElementById("claimForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let claim = {
        id: Date.now(),
        policyId: Number(document.getElementById("claimPolicy").value),
        amount: Number(document.getElementById("claimAmount").value),
        date: document.getElementById("claimDate").value,
        description: document.getElementById("claimDescription").value,
        status: "Pending"
    };

    claims.push(claim);

    saveData();
    renderClaims();
    updateDashboard();

    this.reset();
    alert("Claim Submitted Successfully!");
});

// CLAIM HISTORY

function renderClaims() {
    document.getElementById("claimHistory").innerHTML =
        claims.map(c => `
            <p>
                Claim #${c.id} |
                ₹${c.amount.toLocaleString("en-IN")} |
                ${c.date} |
                ${c.status}
            </p>
        `).join("") || "No claims available.";
}

// COMMUNICATION

document.getElementById("communicationForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let message = {
        id: Date.now(),
        holderId: Number(document.getElementById("communicationHolder").value),
        type: document.getElementById("messageType").value,
        subject: document.getElementById("messageSubject").value,
        content: document.getElementById("messageContent").value,
        date: new Date().toLocaleDateString()
    };

    communications.push(message);

    saveData();
    renderCommunications();

    this.reset();
    alert("Notification Sent Successfully! (Simulation)");
});

// COMMUNICATION HISTORY

function renderCommunications() {
    document.getElementById("communicationHistory").innerHTML =
        communications.map(m => {
            let holder = policyHolders.find(h => h.id === m.holderId);

            return `
                <p>
                    ${holder ? holder.name : "Unknown"} |
                    ${m.type} |
                    ${m.subject} |
                    ${m.date}
                </p>
            `;
        }).join("") || "No communication history.";
}

// REPORTS

document.getElementById("generateReport").addEventListener("click", function() {
    document.getElementById("reportContent").innerHTML = `
        <h3>PolicyPro Summary Report</h3>
        <p>Total Holders: ${policyHolders.length}</p>
        <p>Total Policies: ${policies.length}</p>
        <p>Active Policies: ${policies.filter(p => p.status === "Active").length}</p>
        <p>Total Premium: ₹${premiums.reduce((s,p) => s + p.amount, 0).toLocaleString("en-IN")}</p>
        <p>Total Claims: ${claims.length}</p>
        <p>Pending Claims: ${claims.filter(c => c.status === "Pending").length}</p>
    `;
});


// EXPORT CSV

document.getElementById("exportCSV").addEventListener("click", function() {

    let rows = [
        ["Record Type", "Record Details"]
    ];

    function addRecords(type, records) {
        records.forEach(record => {
            rows.push([type, JSON.stringify(record)]);
        });
    }

    addRecords("Policy Holder", policyHolders);
    addRecords("Policy", policies);
    addRecords("Premium", premiums);
    addRecords("Claim", claims);
    addRecords("Communication", communications);

    let csv = rows.map(row =>
        row.map(value =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(",")
    ).join("\n");

    let blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    let url = URL.createObjectURL(blob);

    let link = document.createElement("a");
    link.href = url;
    link.download = "PolicyPro_Full_Report.csv";
    link.click();

    URL.revokeObjectURL(url);
});


document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault();
    alert("Demo login submitted. Authentication is not configured.");
});

// INITIALIZE APPLICATION

renderHolders();
renderPolicies();
renderPremiums();
renderClaims();
renderCommunications();
updateDashboard();

console.log("PolicyPro Application Loaded Successfully!");
