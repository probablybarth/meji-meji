# Micro-Commits Workflow

This workflow instructs the AI assistant to inspect all local changes (staged and unstaged) and break them down into granular micro-commits.

## Instructions

I have a set of dirty/unstaged/staged changes in my repository. I want you to inspect all changed files and split my edits into highly granular "micro-commits". Please adhere to the following rules:

1. **Keep Commits as Small as Physically Possible**: Break changes down to the absolute smallest logical units. If a single file contains multiple unrelated changes (e.g., adding an event listener AND updating class names/links in a template), stage and commit those changes separately.
2. **Commit Order & Logic**: Structure the commits logically (e.g., file removals/cleanup first, structural HTML updates next, typography/base styling, new scripts/integrations, and page-specific styling refinements last).
3. **Descriptive & Precise Commit Messages**: Write clear, descriptive, and specific commit messages explaining exactly *what* changed (e.g., "Add scroll event listener to toggle filled navbar background" instead of generic messages like "update navbar script").
4. **Draft a Proposal First**: Before running any commits, output a numbered list of the proposed commits showing the files and a brief description of each change, then ask for my approval to execute them.
