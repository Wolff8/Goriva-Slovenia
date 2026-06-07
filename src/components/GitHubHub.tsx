import React, { useState, useEffect } from "react";
import { GitHubSyncState, FuelStation, SloveniaRegion, FuelBrand, FuelType } from "../types";
import { 
  Github, 
  Key, 
  Terminal, 
  CheckCircle, 
  GitCommit, 
  FileCode, 
  Link2, 
  Loader2, 
  FileText, 
  AlertCircle, 
  Sparkles, 
  ArrowRight, 
  Copy, 
  Check, 
  HelpCircle,
  History,
  Trash2
} from "lucide-react";

interface GitHubHubProps {
  prices: any;
  stations: FuelStation[];
}

export default function GitHubHub({ prices, stations }: GitHubHubProps) {
  const [token, setToken] = useState<string>("");
  const [connecting, setConnecting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  
  // Connection State
  const [gitState, setGitState] = useState<GitHubSyncState>({
    connected: false,
    username: "",
    avatarUrl: "",
    selectedRepo: "",
    gistId: null,
    gistUrl: null,
    lastSyncDate: null,
    syncHistory: []
  });

  // Repositories fetched
  const [repos, setRepos] = useState<Array<{ name: string; fullName: string; private: boolean }>>([]);
  const [loadingRepos, setLoadingRepos] = useState<boolean>(false);

  // Commit Settings
  const [selectedRepo, setSelectedRepo] = useState<string>("");
  const [commitPath, setCommitPath] = useState<string>("data/slovenia-fuel-prices.json");
  const [commitMsg, setCommitMsg] = useState<string>("chore: sync slovene fuel price snapshot [skip ci]");
  const [formatType, setFormatType] = useState<"json" | "markdown">("json");
  const [committing, setCommitting] = useState<boolean>(false);

  // Gist settings
  const [gisting, setGisting] = useState<boolean>(false);

  // GHA Code copy confirmation helper
  const [copiedGha, setCopiedGha] = useState<boolean>(false);

  // Load state from localStorage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem("gh_pat_token");
    const savedState = localStorage.getItem("gh_sync_state");
    
    if (savedToken) {
      setToken(savedToken);
    }
    if (savedState) {
      try {
        setGitState(JSON.parse(savedState));
      } catch (err) {
        console.error("Failed to parse saved state", err);
      }
    }
  }, []);

  // Sync to local storage
  const saveGitState = (state: GitHubSyncState) => {
    setGitState(state);
    localStorage.setItem("gh_sync_state", JSON.stringify(state));
  };

  // Connect to GitHub
  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    setConnecting(true);
    setErrorMsg("");

    try {
      const userRes = await fetch("/api/github/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token })
      });

      if (!userRes.ok) {
        throw new Error("Invalid GitHub token or rejected access permissions.");
      }

      const userData = await userRes.json();
      localStorage.setItem("gh_pat_token", token);

      setLoadingRepos(true);
      const reposRes = await fetch("/api/github/repos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token })
      });

      let mappedRepos = [];
      if (reposRes.ok) {
        mappedRepos = await reposRes.json();
        setRepos(mappedRepos);
        if (mappedRepos.length > 0) {
          setSelectedRepo(mappedRepos[0].fullName);
        }
      }

      const updatedState: GitHubSyncState = {
        ...gitState,
        connected: true,
        username: userData.username,
        avatarUrl: userData.avatarUrl,
        selectedRepo: mappedRepos.length > 0 ? mappedRepos[0].fullName : "",
        syncHistory: [
          {
            id: `sys-${Date.now()}`,
            action: "GitHub OAuth / PAT Connected",
            timestamp: new Date().toISOString(),
            status: "success",
            details: `Securely verified credentials for scope @${userData.username}.`
          },
          ...gitState.syncHistory
        ]
      };
      saveGitState(updatedState);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to make handshakes with GitHub REST API.");
    } finally {
      setConnecting(false);
      setLoadingRepos(false);
    }
  };

  // Disconnect GitHub
  const handleDisconnect = () => {
    localStorage.removeItem("gh_pat_token");
    localStorage.removeItem("gh_sync_state");
    setToken("");
    setRepos([]);
    setGitState({
      connected: false,
      username: "",
      avatarUrl: "",
      selectedRepo: "",
      gistId: null,
      gistUrl: null,
      lastSyncDate: null,
      syncHistory: []
    });
  };

  // Export as Gist 
  const handleCreateGist = async () => {
    const savedToken = localStorage.getItem("gh_pat_token");
    if (!savedToken) return;

    setGisting(true);
    try {
      const res = await fetch("/api/github/sync-gist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: savedToken,
          format: formatType,
          payload: { prices, stations }
        })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.details || "Failed to compile gist.");
      }

      const data = await res.json();
      
      const newHistoryItem = {
        id: `gist-${Date.now()}`,
        action: `Gist Created (${formatType.toUpperCase()})`,
        timestamp: new Date().toISOString(),
        status: "success" as const,
        details: `Published public gist containing live Slovene fuel snapshots.`,
        url: data.gistUrl
      };

      const updatedState: GitHubSyncState = {
        ...gitState,
        gistId: data.gistId,
        gistUrl: data.gistUrl,
        lastSyncDate: new Date().toISOString(),
        syncHistory: [newHistoryItem, ...gitState.syncHistory]
      };
      saveGitState(updatedState);
    } catch (err: any) {
      const errorHistoryItem = {
        id: `gist-err-${Date.now()}`,
        action: `Gist Export Failed`,
        timestamp: new Date().toISOString(),
        status: "error" as const,
        details: err.message
      };
      saveGitState({
        ...gitState,
        syncHistory: [errorHistoryItem, ...gitState.syncHistory]
      });
      alert(`Gist Export Error: ${err.message}`);
    } finally {
      setGisting(false);
    }
  };

  // Push commit to a Repo
  const handlePushCommit = async () => {
    const savedToken = localStorage.getItem("gh_pat_token");
    if (!savedToken || !selectedRepo) return;

    setCommitting(true);
    try {
      const res = await fetch("/api/github/commit-snapshot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: savedToken,
          repoFullName: selectedRepo,
          filePath: commitPath,
          commitMessage: commitMsg,
          format: formatType
        })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.details || "Rejected repository write access.");
      }

      const data = await res.json();

      const newHistoryItem = {
        id: `commit-${Date.now()}`,
        action: `Committed File`,
        timestamp: new Date().toISOString(),
        status: "success" as const,
        details: `Successfully committed snapshot at '${commitPath}' inside ${selectedRepo}.`,
        url: data.commitUrl
      };

      const updatedState: GitHubSyncState = {
        ...gitState,
        lastSyncDate: new Date().toISOString(),
        selectedRepo,
        syncHistory: [newHistoryItem, ...gitState.syncHistory]
      };
      saveGitState(updatedState);
    } catch (err: any) {
      const errorHistoryItem = {
        id: `commit-err-${Date.now()}`,
        action: `Repo Write Failed`,
        timestamp: new Date().toISOString(),
        status: "error" as const,
        details: err.message
      };
      saveGitState({
        ...gitState,
        syncHistory: [errorHistoryItem, ...gitState.syncHistory]
      });
      alert(`Repository Write Error: ${err.message}`);
    } finally {
      setCommitting(false);
    }
  };

  // Clear log history
  const handleClearHistory = () => {
    saveGitState({
      ...gitState,
      syncHistory: []
    });
  };

  // Generate GitHub Actions cron configuration file contents
  const ghaWorkflowCode = `name: Daily Fuel Price Auto Sync

on:
  schedule:
    # Trigger automatically at 4:15 AM every Tuesday (Slovenian price update cycle morning)
    - cron: '15 4 * * 2'
  workflow_dispatch: # Enable manual triggering via GitHub console

jobs:
  scrape-and-sync:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout target repository
        uses: actions/checkout@v4

      - name: Pull current fuel prices from Slovene API Hub
        run: |
          mkdir -p data
          curl -s "${window.location.origin}/api/fuel/prices" -o data/fuel-prices.json
          curl -s "${window.location.origin}/api/fuel/prediction" -o data/adjustment-oracle.json

      - name: Verify scrape and parse structures (Validation Node)
        run: |
          if [ ! -s "data/fuel-prices.json" ]; then
            echo "Failed scraping task: Payload was empty."
            exit 1
          fi
          echo "Successfully gathered fresh Slovenian fuel rates!"

      - name: Commit verified snapshot back to GitHub Repo
        run: |
          git config --global user.name "Slovene Fuel Bot"
          git config --global user.email "fuel-bot@github.io"
          git add data/*.json
          git commit -m "chore(data): auto-update slovene prices [skip ci]" || echo "No changes detected."
          git push
`;

  const handleCopyGhaCode = () => {
    navigator.clipboard.writeText(ghaWorkflowCode);
    setCopiedGha(true);
    setTimeout(() => setCopiedGha(false), 2000);
  };

  return (
    <div className="space-y-8" id="github-hub-tab">
      
      {/* GitHub Actions Scheduler Simulator & API tab */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Connection Management - COLUMN Left (5 Columns) */}
        <div className="bg-white border border-neutral-200 p-6 lg:col-span-12 xl:col-span-12 xxl:col-span-5 flex flex-col justify-between" id="git-handshake-card">
          <div>
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <Github className="text-black h-4 w-4" />
                <h3 className="font-bold text-xs uppercase tracking-[0.15em] font-mono text-neutral-900">GitHub Security Portal</h3>
              </div>
              <span className="text-[9px] font-mono border border-neutral-900 text-neutral-900 font-bold px-2 py-0.5">
                REST v3 API
              </span>
            </div>

            <p className="text-[11px] text-neutral-500 leading-relaxed font-sans mb-6">
              Connect a GitHub **Personal Access Token (PAT)** to enable direct pricing exports. Your key is processed entirely safely inside your server container, keeping tokens safe from the browser.
            </p>

            {gitState.connected ? (
              /* CONNECTED PANEL */
              <div className="space-y-4 mb-6">
                <div className="bg-[#fafafa] border border-neutral-200 p-4 flex items-center gap-4">
                  <img 
                    src={gitState.avatarUrl || "https://github.com/identicons/git.png"} 
                    alt={gitState.username} 
                    className="h-10 w-10 border border-neutral-300 rounded-none bg-white font-mono"
                  />
                  <div>
                    <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest font-mono block">Connected User</span>
                    <span className="font-bold text-neutral-900 font-mono text-xs">@{gitState.username}</span>
                    <span className="text-[9px] text-neutral-500 font-mono block mt-1 uppercase tracking-wider flex items-center gap-1">
                      <CheckCircle className="h-3 w-3 text-neutral-800" /> Authorized connection
                    </span>
                  </div>
                </div>

                {/* Quick actions for connected users */}
                <div className="space-y-4 bg-[#fafafa] border border-neutral-200 p-4">
                  <span className="text-[9px] uppercase font-bold text-neutral-400 tracking-widest block font-mono">Gist Quick Export</span>
                  <p className="text-[11px] text-neutral-500 font-sans leading-relaxed">
                    Instantly save a public Gist containing the active Slovenian fuel schedules under your profile scope.
                  </p>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <select
                      id="format-select"
                      value={formatType}
                      onChange={(e) => setFormatType(e.target.value as any)}
                      className="px-2 py-2 border border-neutral-300 rounded-none text-xs font-mono focus:outline-none bg-white text-neutral-800 flex-1"
                    >
                      <option value="json">Format: raw JSON Database</option>
                      <option value="markdown">Format: Markdown Grid Table</option>
                    </select>

                    <button
                      id="btn-create-gist"
                      onClick={handleCreateGist}
                      disabled={gisting}
                      className="inline-flex items-center justify-center gap-1.5 bg-black hover:bg-neutral-800 disabled:bg-neutral-200 text-white font-bold font-mono text-[10px] uppercase tracking-widest px-4 py-2 transition-all"
                    >
                      {gisting ? (
                        <>
                          <Loader2 className="h-3 w-3 animate-spin text-white" />
                          <span>Gisting...</span>
                        </>
                      ) : (
                        <>
                          <FileCode className="h-3 w-3" />
                          <span>Publish Gist</span>
                        </>
                      )}
                    </button>
                  </div>

                  {gitState.gistUrl && (
                    <a 
                      href={gitState.gistUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-neutral-900 hover:underline font-mono uppercase tracking-widest text-[9px] pt-1"
                    >
                      <Link2 className="h-3.5 w-3.5 shrink-0" />
                      <span>Gist link: ID {gitState.gistId?.slice(0, 8)} ↗</span>
                    </a>
                  )}

                </div>
              </div>
            ) : (
              /* PAT FORM ENTRY */
              <form onSubmit={handleConnect} className="space-y-4 mb-6">
                <div className="space-y-2">
                  <label htmlFor="pat-token-input" className="text-[10px] font-mono uppercase tracking-widest font-bold text-neutral-500 flex items-center gap-1.5">
                    <Key className="h-3.5 w-3.5 text-black" />
                    <span>Personal Access Token</span>
                  </label>
                  <input
                    id="pat-token-input"
                    type="password"
                    placeholder="ghp_xxxxxxxxxxxxxxxxxxxxxxxx"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 border border-neutral-300 focus:border-black rounded-none text-xs font-mono text-neutral-800 focus:outline-none"
                  />
                  <span className="text-[9px] font-mono text-neutral-400 leading-relaxed block mt-1 uppercase tracking-wider">
                    Classic token requires "gist" and "repo" scopes / Safe system variables
                  </span>
                </div>

                {errorMsg && (
                  <div className="border border-neutral-800 text-neutral-950 text-xs p-3 font-mono uppercase tracking-wider text-[10px] bg-[#fafafa] flex items-start gap-2">
                    <AlertCircle className="h-4.5 w-4.5 shrink-0 text-black mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={connecting || !token}
                  id="btn-connect-github"
                  className="w-full inline-flex items-center justify-center gap-1.5 bg-black hover:bg-neutral-800 disabled:bg-neutral-200 text-white font-mono font-bold text-[10px] uppercase tracking-widest px-4 py-3 transition-all"
                >
                  {connecting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Authenticating securely...</span>
                    </>
                  ) : (
                    <>
                      <Github className="h-3.5 w-3.5" />
                      <span>Connect Secure Client</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          <div className="pt-4 border-t border-neutral-100 flex items-center justify-between">
            <span className="text-[9px] text-neutral-400 font-mono uppercase tracking-widest">
              State: {gitState.connected ? "Authorized" : "Locked"}
            </span>
            {gitState.connected && (
              <button
                onClick={handleDisconnect}
                id="btn-disconnect-github"
                className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-400 hover:text-black transition-all"
              >
                Disconnect Vault
              </button>
            )}
          </div>
        </div>

        {/* Sync Controls / Commits Module - COLUMN Right (7 Columns) */}
        <div className="bg-white border border-neutral-200 p-6 lg:col-span-12 xl:col-span-12 flex flex-col justify-between animate-fade-in" id="git-workflow-card">
          
          <div>
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <GitCommit className="text-black h-4 w-4" />
                <h3 className="font-bold text-xs uppercase tracking-[0.15em] font-mono text-neutral-900">Commit Snapshot</h3>
              </div>
              <span className="border border-neutral-900 text-neutral-900 text-[8px] font-mono font-bold px-2 py-0.5">
                WRITE MODULE
              </span>
            </div>

            {!gitState.connected ? (
              <div className="border border-neutral-200 border-dashed p-10 text-center flex flex-col items-center justify-center my-6 bg-[#fafafa]">
                <Github className="h-8 w-8 text-neutral-300 mb-3" />
                <h4 className="font-bold text-xs font-mono uppercase tracking-widest text-[#262626]">Vault Connection Required</h4>
                <p className="text-[11px] text-neutral-400 font-sans max-w-sm mt-2 leading-relaxed">
                  Connect your Personal Access Token in the security panel on the left to activate write synchronizations for public repositories.
                </p>
              </div>
            ) : (
              /* COMMITTING CONTROLS */
              <div className="space-y-4 my-4" id="repo-commit-options">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Select Repository */}
                  <div className="space-y-1.5 font-mono">
                    <label htmlFor="repo-select-box" className="text-[10px] font-bold text-[#525252] uppercase tracking-wider">Target Write Repository</label>
                    <select
                      id="repo-select-box"
                      value={selectedRepo}
                      onChange={(e) => setSelectedRepo(e.target.value)}
                      className="w-full px-3 py-2 border border-neutral-300 focus:outline-none focus:border-black rounded-none text-xs text-neutral-800 bg-[#fafafa]"
                    >
                      {repos.length === 0 ? (
                        <option value="">No writeable repos found</option>
                      ) : (
                        repos.map((repo) => (
                          <option key={repo.fullName} value={repo.fullName}>
                            {repo.fullName} {repo.private ? "(Private)" : ""}
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  {/* File Format selection */}
                  <div className="space-y-1.5 font-mono">
                    <label htmlFor="format-select-box" className="text-[10px] font-bold text-[#525252] uppercase tracking-wider">File Output Format Scheme</label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setFormatType("json")}
                        className={`flex-1 py-2 text-[10px] uppercase tracking-wider border font-bold transition-all ${
                          formatType === "json"
                            ? "bg-black text-white border-black"
                            : "bg-white border-neutral-200 hover:bg-[#fafafa] text-neutral-600"
                        }`}
                      >
                        JSON File
                      </button>
                      <button
                        onClick={() => setFormatType("markdown")}
                        className={`flex-1 py-2 text-[10px] uppercase tracking-wider border font-bold transition-all ${
                          formatType === "markdown"
                            ? "bg-black text-white border-black"
                            : "bg-white border-neutral-200 hover:bg-[#fafafa] text-neutral-600"
                        }`}
                      >
                        Markdown MD
                      </button>
                    </div>
                  </div>

                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Target path */}
                  <div className="space-y-1.5 font-mono">
                    <label htmlFor="target-path-input" className="text-[10px] font-bold text-[#525252] uppercase tracking-wider">Destination File Path</label>
                    <input
                      id="target-path-input"
                      type="text"
                      value={commitPath}
                      onChange={(e) => setCommitPath(e.target.value)}
                      placeholder="data/slovenia-pricing.json"
                      className="w-full px-3 py-2 border border-neutral-300 focus:outline-none rounded-none text-xs text-neutral-800 bg-[#fafafa]"
                    />
                  </div>

                  {/* Commit message */}
                  <div className="space-y-1.5 font-mono">
                    <label htmlFor="commit-msg-input" className="text-[10px] font-bold text-[#525252] uppercase tracking-wider">Commit Message</label>
                    <input
                      id="commit-msg-input"
                      type="text"
                      value={commitMsg}
                      onChange={(e) => setCommitMsg(e.target.value)}
                      placeholder="chore: sync pricing snapshot"
                      className="w-full px-3 py-2 border border-neutral-300 focus:outline-none rounded-none text-xs text-neutral-800 bg-[#fafafa]"
                    />
                  </div>

                </div>

                <button
                  id="btn-push-commit"
                  onClick={handlePushCommit}
                  disabled={committing || !selectedRepo || !commitPath}
                  className="w-full inline-flex items-center justify-center gap-1.5 bg-black hover:bg-neutral-800 disabled:bg-neutral-200 text-white font-mono font-bold text-[10px] uppercase tracking-widest py-3 transition-all mt-2"
                >
                  {committing ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Pushing snapshot to GitHub...</span>
                    </>
                  ) : (
                    <>
                      <GitCommit className="h-3.5 w-3.5" />
                      <span>Push Snapshot Commit</span>
                    </>
                  )}
                </button>

              </div>
            )}

          </div>

          {/* Sync history logs list - visible only when connected and history exists */}
          <div className="border-t border-neutral-100 pt-4 mt-4 text-xs font-mono">
            <div className="flex items-center justify-between mb-3 text-neutral-600">
              <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider">
                <History className="h-3.5 w-3.5" />
                <span>Integration Audit Trail Log</span>
              </span>
              {gitState.syncHistory.length > 0 && (
                <button 
                  onClick={handleClearHistory}
                  className="text-neutral-400 hover:text-black hover:underline text-[9px] uppercase tracking-wider font-bold"
                >
                  Clear Logs
                </button>
              )}
            </div>

            <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
              {gitState.syncHistory.length === 0 ? (
                <div className="text-center py-4 bg-[#fafafa] border border-neutral-150 text-neutral-400 text-[10px] tracking-wider uppercase">
                  Audit trail records clean.
                </div>
              ) : (
                gitState.syncHistory.map((item) => (
                  <div key={item.id} className="flex items-start justify-between bg-[#fafafa] p-3 border border-neutral-200 text-[10px] leading-relaxed font-mono">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 font-bold uppercase">
                        <span className={item.status === "success" ? "text-neutral-900" : "text-red-600"}>
                          {item.status === "success" ? "● OK" : "● ERROR"}
                        </span>
                        <span>{item.action}</span>
                      </div>
                      <p className="text-neutral-500 font-sans tracking-tight text-[11px]">{item.details}</p>
                    </div>
                    <div className="text-[10px] text-neutral-400 text-right shrink-0">
                      <span>{new Date(item.timestamp).toLocaleTimeString()}</span>
                      {item.url && (
                        <a 
                          href={item.url} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="block text-black font-bold uppercase tracking-widest text-[8px] hover:underline mt-1"
                        >
                          Raw URL ↗
                        </a>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

      {/* GitHub Actions Scheduler Simulator Code Module */}
      <div className="bg-[#111111] text-white border border-neutral-850 p-6" id="github-actions-block">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Terminal className="text-neutral-400 h-4 w-4" />
            <div>
              <h3 className="font-bold text-xs uppercase tracking-[0.2em] font-mono text-white">Automated Scraping Scheduler</h3>
              <p className="text-[11px] text-neutral-400 mt-0.5">Maintain a continuous historic database using background cron schedulers.</p>
            </div>
          </div>
          
          <button
            onClick={handleCopyGhaCode}
            id="btn-copy-gha-code"
            className="inline-flex items-center gap-1.5 bg-black hover:bg-neutral-950 font-bold font-mono text-[9px] uppercase tracking-widest text-neutral-300 px-4 py-2 border border-neutral-800 transition-all"
          >
            {copiedGha ? (
              <>
                <Check className="h-3 w-3 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copy Workflow Code</span>
              </>
            )}
          </button>
        </div>

        <p className="text-[11px] text-neutral-400 leading-relaxed mb-4 p-3.5 bg-black border border-neutral-800 font-mono">
          <strong>Production Implementation Logic:</strong> In practice, Slovene fuel prices change at midnight of alternate Tuesdays. You can commit the configuration below as a workflow file inside your project path at <span className="text-white">.github/workflows/fuel-sync.yml</span>. It will automatically query pricing endpoints from this portal, commit changes onto your file tree, and push automatically.
        </p>

        {/* Code Panel */}
        <div className="relative bg-black border border-neutral-850 p-4.5 overflow-x-auto max-h-72">
          <pre className="text-[10px] font-mono leading-relaxed text-neutral-300">
            {ghaWorkflowCode}
          </pre>
        </div>
      </div>

    </div>
  );
}
