(() => {
  const STORAGE_KEY = "infra-atlas-progress-v2";

  const empty = () => ({
    completed: [],
    practice: [],
    projects: [],
  });

  const load = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return {
        completed: Array.isArray(saved?.completed) ? saved.completed : [],
        practice: Array.isArray(saved?.practice) ? saved.practice : [],
        projects: Array.isArray(saved?.projects) ? saved.projects : [],
      };
    } catch {
      return empty();
    }
  };

  const save = (value) => localStorage.setItem(STORAGE_KEY, JSON.stringify(value));

  const updateSidebar = () => {
    const { completed } = load();
    document.querySelectorAll(".sidebar-content a[href*='/lessons/']").forEach((link) => {
      const path = new URL(link.href, location.origin).pathname;
      link.classList.toggle("lesson-complete", completed.includes(path));
    });
  };

  window.InfraProgress = {
    get: load,
    save,
    toggleLesson(path) {
      const progress = load();
      const index = progress.completed.indexOf(path);
      if (index >= 0) progress.completed.splice(index, 1);
      else progress.completed.push(path);
      save(progress);
      updateSidebar();
      window.dispatchEvent(new CustomEvent("infra-progress"));
      return progress;
    },
    setPractice(path, checked) {
      const progress = load();
      const index = progress.practice.indexOf(path);
      if (checked && index < 0) progress.practice.push(path);
      if (!checked && index >= 0) progress.practice.splice(index, 1);
      save(progress);
      window.dispatchEvent(new CustomEvent("infra-progress"));
      return progress;
    },
    toggleProject(key, checked) {
      const progress = load();
      const index = progress.projects.indexOf(key);
      if (checked && index < 0) progress.projects.push(key);
      if (!checked && index >= 0) progress.projects.splice(index, 1);
      save(progress);
      window.dispatchEvent(new CustomEvent("infra-progress"));
      return progress;
    },
    updateSidebar,
    totalLessons: 40,
  };

  document.addEventListener("DOMContentLoaded", updateSidebar);
  document.addEventListener("astro:page-load", updateSidebar);
})();
