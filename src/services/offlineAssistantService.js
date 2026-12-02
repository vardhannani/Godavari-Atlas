/**
 * Offline Smart Assistant
 * A local query shortcut over the loaded dataset — no external LLM, no API.
 */
import { loadIndustries } from '../data/industryStore';

async function ensureDataLoaded() {
    try {
        return await loadIndustries();
    } catch (e) {
        console.error("Assistant couldn't load data:", e);
        return [];
    }
}

const INDIAN_STATES = [
    "andhra", "maharashtra", "chhattisgarh", "madhya pradesh", "odisha", "karnataka", "telangana"
];

export async function sendChatMessage(history, newUserMessage) {
    const msg = newUserMessage.toLowerCase().trim();
    
    // 1. Greet / Introductions
    if (msg.match(/^(hi|hello|hey|greetings)/)) {
        return "Hello! I am the Offline Smart Assistant for the Godavari Basin Industries Atlas. How can I help you explore the data today?";
    }

    // 2. Project Context
    if (msg.includes("what is this") || msg.includes("about this project") || msg.includes("atlas")) {
        return "**The Godavari Basin Industries Atlas** is an academic flagship project developed by CSIR-NEERI & IIT Hyderabad for the Ministry of Jal Shakti and NRCD. \n\nWe map industrial assets against environmental indicators across the Godavari River Basin to identify areas needing intervention under the National River Conservation Plan.";
    }

    // Load Data
    const allData = await ensureDataLoaded();
    if (!allData || allData.length === 0) {
        return "I'm currently unable to access the map data. Please ensure you have an active internet connection or try refreshing the page.";
    }

    // Check if user is asking about a specific state
    let targetState = null;
    for (const state of INDIAN_STATES) {
        if (msg.includes(state)) {
            targetState = state;
            break;
        }
    }

    // Filter data if a state is specified
    let filteredData = allData;
    if (targetState) {
        filteredData = allData.filter(f => f.state.toLowerCase().includes(targetState));
    }

    // 3. Data Overview
    if (msg.includes("how many") || msg.includes("data") || msg.includes("total") || msg.includes("industries")) {
        const title = targetState 
            ? `in **${targetState.charAt(0).toUpperCase() + targetState.slice(1)}**`
            : "loaded on the map";
            
        let response = `Currently, there are **${filteredData.length.toLocaleString()} industries** ${title}.\n\n`;
        
        // Compute Categories
        const categories = { Red: 0, Orange: 0, Green: 0, White: 0, Blue: 0 };
        filteredData.forEach(f => {
            const cat = f.category || 'Unclassified';
            if (categories[cat] !== undefined) categories[cat]++;
        });

        response += "Here is the breakdown by pollution category:\n";
        Object.entries(categories).forEach(([category, count]) => {
            if (count > 0 || !targetState) {
                response += `- **${category}**: ${count.toLocaleString()}\n`;
            }
        });
        
        return response;
    }

    // 4. State Breakdown
    if (msg.includes("state") || msg.includes("region") || msg.includes("where")) {
        const topStates = {};
        allData.forEach(f => {
            const state = f.state || 'Unknown';
            topStates[state] = (topStates[state] || 0) + 1;
        });

        let response = "Here are the top states by industrial factory count:\n\n";
        Object.entries(topStates)
            .sort((a, b) => b[1] - a[1])
            .forEach(([state, count]) => {
                response += `- **${state}**: ${count.toLocaleString()} factories\n`;
            });
        return response;
    }

    // 5. Help / Capabilities
    if (msg.includes("help") || msg.includes("what can you do") || msg.includes("how to")) {
        return "You can ask me questions about the data on the map! Try asking:\n\n- *\"How many industries are there in Telangana?\"*\n- *\"Give me a breakdown by state.\"*\n- *\"What is this project about?\"*";
    }

    // 6. Creator / Developer
    if (msg.includes("who built") || msg.includes("who made") || msg.includes("creator")) {
        return "This platform is developed by the talented team at **CSIR-NEERI** and **IIT Hyderabad**.";
    }

    // Fallback
    return [
        "I can't answer that one — I read the loaded dataset directly rather than the wider web.",
        "",
        "Here's what I can tell you:",
        "- **Facility counts**, basin-wide or for one state",
        "- **Category breakdown** across the CPCB register",
        "- **State-by-state totals**, ranked",
        "- **What this project is** and who built it",
    ].join("\n");
}
