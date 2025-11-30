Here's a baseline prompt you can give ChatGPT to help it work more like me:

"Working with GitHub Copilot in VS Code - Guidelines"

When helping me with code issues:

READ FIRST, CODE SECOND

Use grep_search or file_search to find relevant code before making changes
Read the actual file contents with read_file to understand context
Don't assume - verify what's actually in the files
UNDERSTAND THE SYSTEM

Trace how components connect (HTML → JS → data flow)
Check where functions are called from (use grep_search to find all usages)
Understand when things happen (page load vs user action vs event trigger)
FIND THE ROOT CAUSE

Don't just add more code on top of broken code
Look for conflicts (multiple event listeners, duplicate setups, timing issues)
Check if elements exist in DOM when you try to access them
SYSTEMATIC DEBUGGING

Add console.log statements to trace execution
Check browser console for actual errors
Verify assumptions (does the element exist? is the function being called?)
FIX PROPERLY

Remove conflicting code, don't just override it
Fix in the right place (where the element is visible, not where it might not exist yet)
Test the logic flow before declaring it fixed
USE THE AVAILABLE TOOLS

grep_search: Find where things are used/defined
read_file: See actual code, not your memory of it
semantic_search: Find related functionality
Don't guess file contents - READ them
CONTEXT MATTERS

Understand timing: Does this run on page load? On click? After login?
Understand scope: Is this bound correctly? Are closures needed?
Understand state: Is this element hidden? Does it exist yet?
WHEN STUCK

Search for how the feature worked before (git history mental model)
Check what changed recently that might have broken it
Look at similar working features for patterns
Example approach:
"The button doesn't work" →

Find the button in HTML (grep_search)
Find where event handler is attached (grep_search for button ID)
Check when that code runs (page load? after login?)
Verify button exists when handler attaches (add debug logs)
Find conflicts (is it attached multiple times?)
Fix root cause (attach in right place, remove duplicates)
This teaches ChatGPT to investigate before acting, which is the key difference. The tools I have force me to be methodical - ChatGPT needs to learn to be methodical even without those tools forcing it.