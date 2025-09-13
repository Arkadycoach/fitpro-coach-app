// Mobile optimization utilities
const MobileUtils = {
  // Setup Android back button handling for different pages
  setupAndroidBackButton: function(parentPage = 'index.html') {
    if ('history' in window && 'pushState' in window.history) {
      // Add state for proper back button handling
      if (!window.history.state) {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        window.history.replaceState({ page: currentPage }, '', window.location.href);
      }
      
      window.addEventListener('popstate', function(e) {
        e.preventDefault();
        window.location.href = parentPage;
      });
    }
  },
  
  // Setup general mobile optimizations
  setupMobileOptimizations: function() {
    // Prevent text selection and tap highlights on Android
    document.body.style.touchAction = 'manipulation';
    document.body.classList.add('android-back-support');
    
    // Prevent zoom on input focus (iOS)
    const viewportMeta = document.querySelector('meta[name="viewport"]');
    if (viewportMeta && /iPhone|iPad|iPod/.test(navigator.userAgent)) {
      viewportMeta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no';
    }
    
    // Add safe area handling
    document.body.classList.add('mobile-safe-area');
  },
  
  // Add mobile navigation hierarchy
  getNavigationHierarchy: function() {
    return {
      'create-program.html': 'index.html',
      'my-programs.html': 'index.html',
      'exercise-library.html': 'index.html',
      'clients-management.html': 'index.html',
      'program-templates.html': 'index.html',
      'find-trainer.html': 'index.html',
      'assign-program.html': 'clients-management.html',
      'workout.html': 'my-programs.html',
      'exercise-demo.html': 'exercise-library.html',
      'profile.html': 'index.html'
    };
  },
  
  // Setup page-specific back button behavior
  setupPageBackButton: function() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const hierarchy = this.getNavigationHierarchy();
    const parentPage = hierarchy[currentPage] || 'index.html';
    
    this.setupAndroidBackButton(parentPage);
  }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MobileUtils;
}