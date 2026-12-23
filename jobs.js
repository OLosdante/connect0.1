(() => {
    const status = document.getElementById("jobsStatus");
    const listings = document.getElementById("jobListings");
    const search = document.getElementById("jobSearch");
    const typeFilter = document.getElementById("jobType");
    const viewMoreButton = document.getElementById("viewMoreJobs");
    const emailPattern = /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i;
    let jobs = [];
    let showAllJobs = false;

    function addText(parent, tag, className, text) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        element.textContent = text;
        parent.append(element);
        return element;
    }

    function renderJobs() {
        const query = search.value.trim().toLowerCase();
        const selectedType = typeFilter.value;
        const matches = jobs.filter((job) => {
            const text = `${job.title} ${job.company} ${job.location}`.toLowerCase();
            return text.includes(query) && (!selectedType || job.work_type === selectedType);
        });

        listings.replaceChildren();
        viewMoreButton.hidden = matches.length <= 2;
        if (!matches.length) {
            status.textContent = jobs.length
                ? "No jobs match your search."
                : "There are no current openings.";
            return;
        }

        status.textContent = `${matches.length} ${matches.length === 1 ? "job" : "jobs"} available`;
        const visibleJobs = showAllJobs ? matches : matches.slice(0, 2);
        viewMoreButton.textContent = showAllJobs ? "Show fewer jobs" : "View more jobs";
        viewMoreButton.setAttribute("aria-expanded", String(showAllJobs));
        for (const job of visibleJobs) {
            const card = document.createElement("article");
            card.className = "job-card";
            addText(card, "span", "job-type", job.work_type);
            addText(card, "h2", "", job.title);
            addText(card, "p", "job-company", job.company);
            addText(card, "p", "job-location", job.location);
            const description = document.createElement("details");
            description.className = "job-more";
            const summary = addText(description, "summary", "", "Read more");
            const descriptionContent = document.createElement("div");
            addText(descriptionContent, "p", "job-description", job.description);
            const showLess = addText(descriptionContent, "button", "job-show-less", "Show less");
            showLess.type = "button";
            showLess.addEventListener("click", () => {
                description.open = false;
                summary.focus();
            });
            description.append(descriptionContent);
            card.append(description);

            if (job.apply_url) {
                let applyUrl;
                const applicationLink = job.apply_url.trim();
                const emailAddress = applicationLink.replace(/^mailto:/i, "");
                const normalizedLink = emailPattern.test(emailAddress)
                    ? `mailto:${emailAddress}`
                    : applicationLink;
                try {
                    applyUrl = new URL(normalizedLink);
                } catch {
                    addText(card, "p", "job-link-warning", "Application link is invalid; contact the employer for application details.");
                    listings.append(card);
                    continue;
                }
                const isEmailLink = applyUrl.protocol === "mailto:" &&
                    !applyUrl.search && !applyUrl.hash && emailPattern.test(applyUrl.pathname);
                if (applyUrl.protocol !== "https:" && applyUrl.protocol !== "http:" &&
                    !isEmailLink) {
                    addText(card, "p", "job-link-warning", "Application link is invalid; contact the employer for application details.");
                } else {
                    const link = addText(card, "a", "job-apply", "Apply now");
                    link.href = applyUrl.href;
                    if (applyUrl.protocol === "https:" || applyUrl.protocol === "http:") {
                        link.target = "_blank";
                        link.rel = "noopener noreferrer";
                    }
                }
            }
            listings.append(card);
        }
    }

    async function loadJobs() {
        status.textContent = "Loading jobs…";
        try {
            const response = await fetch("/api/jobs");
            const result = await response.json().catch(() => ({
                error: "Cloudflare returned a non-JSON response. Check that the Pages Function for /api/jobs is deployed."
            }));
            if (!response.ok) throw new Error(result.error || `Request failed (${response.status}).`);
            jobs = result.jobs;
            renderJobs();
        } catch (error) {
            status.textContent = `Could not load jobs: ${error.message}`;
        }
    }

    function resetJobList() {
        showAllJobs = false;
        renderJobs();
    }

    viewMoreButton.addEventListener("click", () => {
        showAllJobs = !showAllJobs;
        renderJobs();
    });
    search.addEventListener("input", resetJobList);
    typeFilter.addEventListener("change", resetJobList);
    loadJobs();
})();
