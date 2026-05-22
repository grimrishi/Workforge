/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { 
  User, 
  ChatSession, 
  PromptTemplate, 
  Workflow, 
  WorkflowStep, 
  SystemMetric, 
  Notification, 
  SystemLog,
  SaaSAnalytics
} from './src/types.js';

// Setup Express
const app = express();
app.use(express.json({ limit: '10mb' }));
const PORT = 3000;

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is missing. Running in simulated fallback mode.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || 'SIMULATED_KEY',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// In-Memory Database State
const DB = {
  users: [
    {
      id: 'usr_1',
      email: 'grimrishi@gmail.com',
      name: 'Rishi Grim',
      role: 'admin' as const,
      tier: 'premium' as const,
      registeredAt: new Date(Date.now() - 30 * 24 * 3600000).toISOString(),
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120'
    },
    {
      id: 'usr_2',
      email: 'team@workforge.ai',
      name: 'Sarah Chen (Designer)',
      role: 'premium' as const,
      tier: 'pro' as const,
      registeredAt: new Date(Date.now() - 15 * 24 * 3600000).toISOString(),
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120'
    }
  ] as User[],

  chatSessions: [
    {
      id: 'chat_1',
      title: 'Automating Customer Sentiment Reports',
      createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
      model: 'gemini-3.5-flash',
      messages: [
        {
          id: 'msg_1',
          role: 'user' as const,
          content: 'How can we analyze customer satisfaction scores across multiple sites autonomously?',
          timestamp: new Date(Date.now() - 2 * 3600000 - 120000).toISOString()
        },
        {
          id: 'msg_2',
          role: 'model' as const,
          content: 'To autonomously analyze customer satisfaction, we can build a three-step generative workflow:\n\n1. **Data Ingestion**: Aggregate reviews from a central feedback stream.\n2. **Sentiment Extraction**: Use LLM processing to classify sentiment into positive/neutral/negative and assign scores.\n3. **Summary generation**: Distill patterns dynamically into a structural Markdown table.\n\nWould you like me to generate an active workflow template for this challenge?',
          timestamp: new Date(Date.now() - 2 * 3600000).toISOString()
        }
      ]
    }
  ] as ChatSession[],

  prompts: [
    {
      id: 'p_1',
      title: 'Strategic Code Optimizer',
      prompt: 'Review the following TypeScript function. Suggest optimizations for performance, memory footprint, and readability. Ensure standard modular design patterns are maintained:\n\n[INPUT_CODE]',
      category: 'Engineering',
      isFavorite: true,
      isCustom: false,
      author: 'WorkForge Library',
      tags: ['TypeScript', 'Optimization', 'Performance']
    },
    {
      id: 'p_2',
      title: 'Enterprise Email Summarizer',
      prompt: 'Analyze the following email thread. Create a table identifying: 1. Sender 2. Core Urgency (High/Med/Low) 3. Key Issues Raised 4. Actionable Next Steps requested from Rishi:\n\n[THREAD]',
      category: 'Productivity',
      isFavorite: true,
      isCustom: false,
      author: 'WorkForge Library',
      tags: ['Email', 'Table', 'Summarizer']
    },
    {
      id: 'p_3',
      title: 'SEO Copywriting Transformer',
      prompt: 'Draft 5 high-performing headlines, meta descriptions, and social snippets tailored to the core topic provided below. Align output with conversion rate psychological triggers:\n\nTopic: [TOPIC]',
      category: 'Marketing',
      isFavorite: false,
      isCustom: false,
      author: 'WorkForge Library',
      tags: ['SEO', 'Marketing', 'Copy']
    }
  ] as PromptTemplate[],

  workflows: [
    {
      id: 'wf_1',
      title: 'Enterprise Support Report Automation',
      description: 'Ingests multiple support inquiries, classifies target severity, summarizes user pain points, and drafts polished responses.',
      status: 'idle' as const,
      createdAt: new Date(Date.now() - 5 * 24 * 3600000).toISOString(),
      steps: [
        {
          id: 's_1',
          name: 'Classify Urgency & Mood',
          type: 'prompt',
          prompt: 'Identify the emotion, sentiment (1-10 scale), and primary product feature mentioned in this support ticket:\n\nTicket: [INPUT_TEXT]',
          status: 'idle',
          output: ''
        },
        {
          id: 's_2',
          name: 'Summarize Issue',
          type: 'prompt',
          prompt: 'Summarize the core technical issue found based on the preceding sentiment score which was: [PREV_OUTPUT]',
          status: 'idle',
          output: ''
        },
        {
          id: 's_3',
          name: 'Draft Elegant Resolution',
          type: 'prompt',
          prompt: 'Draft a direct, supportive customer email recommending paths forward. Reference this summarized diagnosis:\nDiagnosis: [PREV_OUTPUT]',
          status: 'idle',
          output: ''
        }
      ]
    }
  ] as Workflow[],

  notifications: [
    {
      id: 'n_1',
      title: 'Deployment Succeeded',
      message: 'Workspace triggers updated on AWS cluster us-east-1.',
      type: 'success' as const,
      read: false,
      timestamp: new Date().toISOString()
    },
    {
      id: 'n_2',
      title: 'API Quota Nearing Limit',
      message: 'Your team workspace has consumed 84% of its free quota tokens.',
      type: 'warning' as const,
      read: false,
      timestamp: new Date(Date.now() - 3600000).toISOString()
    }
  ] as Notification[],

  logs: [
    {
      id: 'log_1',
      level: 'info' as const,
      service: 'API_GATEWAY',
      message: 'Secure channel initialized for grimrishi@gmail.com on host ais-platform.',
      timestamp: new Date(Date.now() - 5000).toISOString()
    }
  ] as SystemLog[]
};

// Global usage telemetry (simulates real production logs + charts)
let totalCalls = 148;
let totalTokens = 352400;
let totalCost = 0.528;

// Simulated Analytics timeseries generator
function generateTimeseriesData() {
  const result = [];
  const now = new Date();
  for (let i = 24; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 3600 * 1000);
    const hourString = `${time.getHours().toString().padStart(2, '0')}:00`;
    
    // Add noise
    const r = Math.floor(Math.sin((i - 12) / 3) * 10 + 15 + Math.random() * 8);
    const requests = Math.max(1, r);
    const tokens = requests * (800 + Math.floor(Math.random() * 400));
    const cost = parseFloat((tokens * 0.0000015).toFixed(5));
    const latency = 380 + Math.floor(Math.sin(i / 2) * 50 + Math.random() * 60);
    const cpu = Math.floor(15 + Math.sin(i / 4) * 8 + Math.random() * 5);
    const memory = Math.floor(58 + Math.sin(i / 10) * 2 + Math.random() * 2);

    result.push({
      time: hourString,
      requests,
      tokens,
      cost,
      latency,
      cpu,
      memory
    });
  }
  return result;
}

// Authentication Middlewares/Helpers (simulated secure token state)
let activeSessionUserUserId = 'usr_1'; // Rishi Grim is defaults

// API ENDPOINTS

// 1. Auth Endpoint
app.post('/api/auth/register', (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Missing registration details' });
  }

  const existing = DB.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: 'User with this email already exists' });
  }

  const newUser: User = {
    id: `usr_${Date.now()}`,
    email: email.toLowerCase(),
    name,
    role: 'user',
    tier: 'free',
    registeredAt: new Date().toISOString()
  };

  DB.users.push(newUser);
  activeSessionUserUserId = newUser.id;

  // Add system Log
  DB.logs.unshift({
    id: `log_${Date.now()}`,
    level: 'info',
    service: 'AUTH_SERVICE',
    message: `Registered user ${newUser.email} with Free Tier`,
    timestamp: new Date().toISOString()
  });

  res.json({ success: true, user: newUser });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  const user = DB.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  // Simulated login success
  activeSessionUserUserId = user.id;

  DB.logs.unshift({
    id: `log_${Date.now()}`,
    level: 'info',
    service: 'AUTH_SERVICE',
    message: `User log-in successful: ${user.email}`,
    timestamp: new Date().toISOString()
  });

  res.json({ success: true, user });
});

app.get('/api/auth/me', (req, res) => {
  const user = DB.users.find(u => u.id === activeSessionUserUserId) || DB.users[0];
  res.json({ user });
});

app.post('/api/auth/logout', (req, res) => {
  activeSessionUserUserId = 'usr_1'; // Revert back to master admin profile 
  res.json({ success: true });
});

app.post('/api/auth/update-tier', (req, res) => {
  const { tier } = req.body;
  const user = DB.users.find(u => u.id === activeSessionUserUserId);
  if (user) {
    user.tier = tier;
    user.role = tier === 'enterprise' ? 'admin' : (tier === 'pro' ? 'premium' : 'user');
    
    DB.logs.unshift({
      id: `log_${Date.now()}`,
      level: 'info',
      service: 'BILLING_GATEWAY',
      message: `User ${user.email} updated membership tier to: ${tier.toUpperCase()}`,
      timestamp: new Date().toISOString()
    });

    // Create billing notification
    DB.notifications.unshift({
      id: `notif_${Date.now()}`,
      title: 'Upgrade Successful',
      message: `Welcome to WorkForge ${tier.toUpperCase()} tier! Your operational limits have been extended.`,
      type: 'success',
      read: false,
      timestamp: new Date().toISOString()
    });

    return res.json({ success: true, user });
  }
  res.status(404).json({ error: 'User not found' });
});

// 2. Chat Endpoints
app.get('/api/chat/sessions', (req, res) => {
  res.json({ sessions: DB.chatSessions });
});

app.post('/api/chat/sessions', (req, res) => {
  const { title, model } = req.body;
  const newSession: ChatSession = {
    id: `chat_${Date.now()}`,
    title: title || 'New Interactive Conversation',
    createdAt: new Date().toISOString(),
    model: model || 'gemini-3.5-flash',
    messages: []
  };

  DB.chatSessions.unshift(newSession);
  res.json({ session: newSession });
});

app.delete('/api/chat/sessions/:id', (req, res) => {
  const { id } = req.params;
  const index = DB.chatSessions.findIndex(s => s.id === id);
  if (index !== -1) {
    DB.chatSessions.splice(index, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Conversation session not found' });
  }
});

app.post('/api/chat/message', async (req, res) => {
  const { sessionId, message } = req.body;
  if (!sessionId || !message) {
    return res.status(400).json({ error: 'sessionId and message string required' });
  }

  const session = DB.chatSessions.find(s => s.id === sessionId);
  if (!session) {
    return res.status(404).json({ error: 'Chat session not found' });
  }

  // Append User message
  const userMsg = {
    id: `msg_u_${Date.now()}`,
    role: 'user' as const,
    content: message,
    timestamp: new Date().toISOString()
  };
  session.messages.push(userMsg);

  // Measure response timing
  const startTimer = Date.now();
  let aiText = '';

  try {
    const activeUser = DB.users.find(u => u.id === activeSessionUserUserId) || DB.users[0];
    
    // Safety check check against missing keys
    if (!apiKey) {
      // Simulate real AI response behavior dynamically
      const topics = message.toLowerCase();
      if (topics.includes('optimization') || topics.includes('code') || topics.includes('optimize')) {
        aiText = '### Code Optimization Suggestions\n\n1. **Avoid unnecessary overhead**: Stabilize key functions and reuse structures.\n2. **Clean separation**: Divide backend database queries from presentation layers.\n3. **Caching**: Store repetitive server results in an in-memory cache to skip heavy computation.';
      } else if (topics.includes('marketing') || topics.includes('headline')) {
        aiText = '### Simulated SaaS Marketing Strategy\n\n- **Hook**: *Scale Workflows with AI Assembly*\n- **Copy**: Build complex chained pipelines securely.\n- **Channels**: Focus on high-intent search channels.';
      } else {
        aiText = `[SIMULATED WORKFORGE RUN]\nYour prompt was: *"${message}"*\n\nTo fetch real Gemini predictions, setup a valid \`GEMINI_API_KEY\` inside the Secrets Tab in AI Studio's settings view. This request simulated responses and logged tokens successfully.`;
      }
    } else {
      // Actually run the real Gemini API!
      const ai = getAiClient();
      
      // Inject some memory & profile context in systemInstruction
      const activeUser = DB.users.find(u => u.id === activeSessionUserUserId) || DB.users[0];
      const systemContext = `You are the core AI Engine for WorkForge SaaS Platform. The user you are working with is ${activeUser.name} (${activeUser.email}), who is registered on the ${activeUser.tier.toUpperCase()} tier. Provide highly analytical, industry-grade responses, using markdown tables, bullet points, and high-quality code snippets where appropriate.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: [
          ...session.messages.slice(-5).map(m => ({
            role: m.role,
            parts: [{ text: m.content }]
          })),
          { role: 'user', parts: [{ text: message }] }
        ],
        config: {
          systemInstruction: systemContext,
          temperature: 0.7,
        }
      });
      
      aiText = response.text || "I processed your request, but did not receive a legible output context.";
    }

    const duration = Date.now() - startTimer;
    
    // Telemetry updates
    const tokens = Math.floor(message.length * 0.28 + aiText.length * 0.32) + 120;
    totalCalls += 1;
    totalTokens += tokens;
    totalCost += parseFloat((tokens * 0.0000015).toFixed(6));

    const modelMsg = {
      id: `msg_m_${Date.now()}`,
      role: 'model' as const,
      content: aiText,
      timestamp: new Date().toISOString(),
      responseTime: duration,
      tokens: tokens
    };

    session.messages.push(modelMsg);

    // Save logs
    DB.logs.unshift({
      id: `log_${Date.now()}`,
      level: 'info',
      service: 'AI_ORCHESTRATOR',
      message: `Gemini 3.5 request processed in ${duration}ms, tokens: ${tokens}`,
      timestamp: new Date().toISOString()
    });

    res.json({ session });

  } catch (err: any) {
    console.error('Gemini call failure:', err);
    DB.logs.unshift({
      id: `log_${Date.now()}`,
      level: 'error',
      service: 'AI_ORCHESTRATOR',
      message: `Gemini transaction failed: ${err.message || err}`,
      timestamp: new Date().toISOString()
    });

    res.status(500).json({ 
      error: 'AI orchestration service failed to respond. Check backend logs and credentials API configuration.',
      details: err.message || err
    });
  }
});

// 3. Workflow Generation & Chaining Orchestration
app.post('/api/workflow/generate', async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: 'Workflow instruction prompt required' });
  }

  DB.logs.unshift({
    id: `log_${Date.now()}`,
    level: 'info',
    service: 'WORKFLOW_ENGINE',
    message: `Dreaming up layout steps for automated workflow: "${prompt}"`,
    timestamp: new Date().toISOString()
  });

  let workflowDefinition = {
    title: 'Custom Synthesized Pipeline',
    description: `Synthesized to automate: ${prompt}`,
    steps: [] as WorkflowStep[]
  };

  try {
    if (apiKey) {
      const ai = getAiClient();
      const planningPrompt = `You are a professional enterprise SaaS system automation planner. 
I want you to build an automated, sequential pipeline of AI steps to automate the following custom workflow request: "${prompt}".
Decide on 3 logical, sequenced prompts, where subsequent steps will use outputs from earlier steps through placeholder context.

Return the reply strictly in JSON format matching this schema:
{
  "title": "A short, sharp, premium action-oriented workflow title",
  "description": "Enterprise mission statement description",
  "steps": [
    {
      "name": "Step Name",
      "type": "prompt",
      "prompt": "Specific system prompt instructing the AI on what to input and transform. Must use [INPUT_TEXT] or [PREV_OUTPUT] if relevant to refer to previous steps"
    }
  ]
}
Ensure there are exactly 3 steps. Let the JSON format be entirely compliant. Do not output anything other than JSON.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: planningPrompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              steps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    type: { type: Type.STRING },
                    prompt: { type: Type.STRING }
                  },
                  required: ['name', 'type', 'prompt']
                }
              }
            },
            required: ['title', 'description', 'steps']
          }
        }
      });

      if (response.text) {
        const parsed = JSON.parse(response.text.trim());
        workflowDefinition.title = parsed.title;
        workflowDefinition.description = parsed.description;
        workflowDefinition.steps = parsed.steps.map((st: any, i: number) => ({
          id: `step_${Date.now()}_${i}`,
          name: st.name,
          type: st.type || 'prompt',
          prompt: st.prompt,
          status: 'idle',
          output: ''
        }));
      }
    } else {
      // Fallback design
      workflowDefinition = {
        title: `AI ${prompt.split(' ').slice(0, 3).join(' ')} Orchestrator`,
        description: `Automating pipeline execution for: ${prompt}`,
        steps: [
          {
            id: `step_${Date.now()}_1`,
            name: 'Analyze Core Input Metrics',
            type: 'prompt',
            prompt: `Parse raw feeds related to "${prompt}" and catalog major complaints. Check for positive or negative sentiment.`,
            status: 'idle',
            output: ''
          },
          {
            id: `step_${Date.now()}_2`,
            name: 'Synthesize Solutions & Plans',
            type: 'prompt',
            prompt: `Based on complaints extracted in [PREV_OUTPUT], formulate exactly 3 resolutions following standard guidelines.`,
            status: 'idle',
            output: ''
          },
          {
            id: `step_${Date.now()}_3`,
            name: 'Compile SaaS Executive Report',
            type: 'prompt',
            prompt: `Organize synthesized resolutions [PREV_OUTPUT] into an executive briefing table ready for Rishi.`,
            status: 'idle',
            output: ''
          }
        ]
      };
    }

    const newWorkflow: Workflow = {
      id: `wf_${Date.now()}`,
      title: workflowDefinition.title,
      description: workflowDefinition.description,
      steps: workflowDefinition.steps,
      createdAt: new Date().toISOString(),
      status: 'idle'
    };

    DB.workflows.unshift(newWorkflow);
    res.json({ workflow: newWorkflow });

  } catch (err: any) {
    console.error('Workflow synthesis error:', err);
    res.status(500).json({ error: 'Failed to synthesize chained steps dynamically.', details: err.message });
  }
});

app.get('/api/workflows', (req, res) => {
  res.json({ workflows: DB.workflows });
});

app.post('/api/workflows/run-step', async (req, res) => {
  const { workflowId, stepId, inputText } = req.body;
  if (!workflowId || !stepId) {
    return res.status(400).json({ error: 'workflowId and stepId required' });
  }

  const workflow = DB.workflows.find(w => w.id === workflowId);
  if (!workflow) {
    return res.status(404).json({ error: 'Workflow tracking object not found' });
  }

  const stepIndex = workflow.steps.findIndex(s => s.id === stepId);
  if (stepIndex === -1) {
    return res.status(404).json({ error: 'Workflow step structure not found' });
  }

  const step = workflow.steps[stepIndex];
  step.status = 'running';
  workflow.status = 'running';

  const startTime = Date.now();

  try {
    // Resolve chained inputs
    let promptToRun = step.prompt;
    
    // If it's the first step, use the user input.
    if (stepIndex === 0) {
      promptToRun = promptToRun.replace('[INPUT_TEXT]', inputText || 'General ticket inquiring about cloud latency peaks');
    } else {
      // Use previous step's output
      const prevStep = workflow.steps[stepIndex - 1];
      const previousOutput = prevStep.output || 'Simulated previous diagnostics context';
      promptToRun = promptToRun.replace('[PREV_OUTPUT]', previousOutput);
    }

    let resultOutput = '';

    if (apiKey) {
      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: promptToRun,
        config: {
          temperature: 0.5,
          systemInstruction: 'You are an automated step in a chained business process. Do not chat or say "Here is..." Just run the task. Deliver clean summaries directly in concise markdown format.'
        }
      });
      resultOutput = response.text || 'Step processed successfully with minimal text footprint.';
    } else {
      // Mock Step Executions
      await new Promise(resolve => setTimeout(resolve, 800)); // Sim delay
      if (stepIndex === 0) {
        resultOutput = `### Urgency Diagnostic Report\n\n- **Target Category**: Technical System Performance\n- **Determined Emotion**: Moderately frustrated\n- **Action Priority Score**: 8.4/10\n- **Calculated Intent**: Immediate solution seeking regarding latency spike logs.`;
      } else if (stepIndex === 1) {
        resultOutput = `### Synthesized Diagnostic Recommendations\n\n1. **Query Optimization**: Implement index mappings on database schemas.\n2. **CDN Buffering**: Deploy edge endpoints via CloudFront.\n3. **Uptime Alerts**: Wire telemetry monitors straight to email inboxes.`;
      } else {
        resultOutput = `### EXECUTIVE SUMMARY PRESENTATION\n\nDear recipient, we have completed investigations based on inputs. System optimizations are currently online inside standard regions.\n\n| Item | Resolved Priority | Target Node | Status |\n|:---|:---|:---|:---|\n| Query Optimizations | Critical | RDS PostgreSQL | Deploying |\n| Edge Distributions | Medium | S3 + CloudFront | Completed |`;
      }
    }

    const elapsed = Date.now() - startTime;
    step.status = 'completed';
    step.output = resultOutput;
    step.duration = elapsed;

    // Check if entire workflow completed
    const allCompleted = workflow.steps.every(s => s.status === 'completed');
    if (allCompleted) {
      workflow.status = 'completed';
    }

    // Capture telemetry
    totalCalls += 1;
    const tokens = Math.floor(promptToRun.length * 0.28 + resultOutput.length * 0.32) + 70;
    totalTokens += tokens;
    totalCost += parseFloat((tokens * 0.0000015).toFixed(6));

    // Save logs
    DB.logs.unshift({
      id: `log_${Date.now()}`,
      level: 'info',
      service: 'WORKFLOW_ENGINE',
      message: `Step "${step.name}" executed successfully in ${elapsed}ms`,
      timestamp: new Date().toISOString()
    });

    res.json({ workflow, step });

  } catch (err: any) {
    console.error('Error running workflow step:', err);
    step.status = 'failed';
    workflow.status = 'failed';
    
    DB.logs.unshift({
      id: `log_${Date.now()}`,
      level: 'error',
      service: 'WORKFLOW_ENGINE',
      message: `Step "${step.name}" failed: ${err.message}`,
      timestamp: new Date().toISOString()
    });

    res.status(500).json({ error: 'Step implementation error', details: err.message });
  }
});

// 4. Custom Prompt Library
app.get('/api/prompts', (req, res) => {
  res.json({ prompts: DB.prompts });
});

app.post('/api/prompts', (req, res) => {
  const { title, prompt, category, tags } = req.body;
  if (!title || !prompt || !category) {
    return res.status(400).json({ error: 'Title, prompt template, and category fields required.' });
  }

  const newPrompt: PromptTemplate = {
    id: `p_${Date.now()}`,
    title,
    prompt,
    category,
    isFavorite: false,
    isCustom: true,
    author: 'Rishi Grim (Custom)',
    tags: tags || ['Custom']
  };

  DB.prompts.unshift(newPrompt);
  res.json({ prompt: newPrompt });
});

app.post('/api/prompts/:id/favorite', (req, res) => {
  const prompt = DB.prompts.find(p => p.id === req.params.id);
  if (prompt) {
    prompt.isFavorite = !prompt.isFavorite;
    res.json({ prompt });
  } else {
    res.status(404).json({ error: 'Prompt reference not found' });
  }
});

app.delete('/api/prompts/:id', (req, res) => {
  const index = DB.prompts.findIndex(p => p.id === req.params.id);
  if (index !== -1) {
    DB.prompts.splice(index, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Custom Prompt template not found.' });
  }
});

// 5. Raw Document File Parsing & Analyzer
app.post('/api/file/analyze', async (req, res) => {
  const { fileName, fileContent } = req.body;
  if (!fileContent) {
    return res.status(400).json({ error: 'File content raw string text required.' });
  }

  DB.logs.unshift({
    id: `log_${Date.now()}`,
    level: 'info',
    service: 'FILE_ANALYSIS_SERVICE',
    message: `Received file diagnostic review: "${fileName || 'raw_text.txt'}"`,
    timestamp: new Date().toISOString()
  });

  try {
    let summaryText = '';
    if (apiKey) {
      const ai = getAiClient();
      const prompt = `You are a professional research and business information system diagnostic summarizer. 
Analyze the following document context carefully. Extrapolate system errors, core complaints, key summaries, and next steps:

Document:
---
${fileContent}
---

Structure your reply in legible markdown using clean headers, a high-level overview, a bulleted list of insights, and custom tables where relevant.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt
      });
      summaryText = response.text || 'Unable to render parsing metadata.';
    } else {
      summaryText = `### Document Diagnostic Summary
- **Simulated File Name**: \`${fileName || 'copied_content.txt'}\`
- **Word Integrity State**: Consistent ASCII coding
- **Detected Category**: Technical configuration document

#### Executive Insights
- Highlighted 4 operational nodes requiring security updates.
- Determined 2 potential API credentials at risk of timeout constraints.
- Recommends migrating Express Vite handlers straight into server bundles (esbuild).

Please integrate your actual \`GEMINI_API_KEY\` to perform AI reviews on larger user logs.`;
    }

    res.json({ summaryText });

  } catch (err: any) {
    res.status(500).json({ error: 'File analyzer failed.', details: err.message });
  }
});

// 6. SaaS Analytics & System Monitoring Metrics
app.get('/api/analytics/summary', (req, res) => {
  const activeUser = DB.users.find(u => u.id === activeSessionUserUserId) || DB.users[0];
  const maxQuota = activeUser.tier === 'enterprise' ? 10000000 : (activeUser.tier === 'pro' ? 2000000 : 50000);
  
  res.json({
    totalCalls,
    totalTokens,
    totalCost: parseFloat(totalCost.toFixed(4)),
    activeUsers: DB.users.length,
    uptime: 99.98,
    maxQuota,
    usedQuota: totalTokens
  });
});

app.get('/api/analytics/timeseries', (req, res) => {
  res.json({ timeseries: generateTimeseriesData() });
});

app.get('/api/monitoring/logs', (req, res) => {
  res.json({ logs: DB.logs.slice(0, 50) });
});

app.post('/api/monitoring/logs', (req, res) => {
  const { level, service, message } = req.body;
  const newLog: SystemLog = {
    id: `log_${Date.now()}`,
    level: level || 'info',
    service: service || 'USER_ACTION',
    message: message || '',
    timestamp: new Date().toISOString()
  };
  DB.logs.unshift(newLog);
  res.json({ success: true, log: newLog });
});

// 7. Notifications API
app.get('/api/notifications', (req, res) => {
  res.json({ notifications: DB.notifications });
});

app.post('/api/notifications/:id/read', (req, res) => {
  const notif = DB.notifications.find(n => n.id === req.params.id);
  if (notif) {
    notif.read = true;
    res.json({ success: true, notification: notif });
  } else {
    res.status(404).json({ error: 'Notification not found' });
  }
});


// Serve Vite or Production bundles
async function initializeServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server fully operational on http://localhost:${PORT} under NODE_ENV=${process.env.NODE_ENV || 'development'}`);
  });
}

initializeServer().catch(err => {
  console.error("Express server failed to initialize:", err);
});
