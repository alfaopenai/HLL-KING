import './App.css'
import Pages from "@/pages/index.jsx"
import { Toaster } from "@/components/ui/toaster"
import { useEffect } from 'react'

function App() {
  // Global error handler
  useEffect(() => {
    const handleError = (event) => {
      console.error('Global error caught:', event.error);
      
      // Aggressive cleanup of all problematic DOM nodes
      try {
        // Clean up all Radix UI portal nodes
        const allRadixNodes = document.querySelectorAll('[data-radix-*]');
        allRadixNodes.forEach(node => {
          try {
            if (node.parentNode) {
              node.parentNode.removeChild(node);
            }
          } catch (e) {
            // Force remove if normal removal fails
            try {
              node.remove();
            } catch (e2) {
              // Ignore all errors
            }
          }
        });
        
        // Clean up any nodes with high z-index
        const highZIndexNodes = document.querySelectorAll('[style*="z-index"]');
        highZIndexNodes.forEach(node => {
          try {
            if (node.parentNode && !document.body.contains(node)) {
              node.parentNode.removeChild(node);
            }
          } catch (e) {
            try {
              node.remove();
            } catch (e2) {
              // Ignore all errors
            }
          }
        });
        
        // Clean up any orphaned divs
        const allDivs = document.querySelectorAll('div');
        allDivs.forEach(div => {
          try {
            if (div.parentNode && !document.body.contains(div) && 
                (div.style.position === 'fixed' || div.style.zIndex > 1000)) {
              div.parentNode.removeChild(div);
            }
          } catch (e) {
            try {
              div.remove();
            } catch (e2) {
              // Ignore all errors
            }
          }
        });
        
        // Clean up any orphaned elements
        const allElements = document.querySelectorAll('*');
        allElements.forEach(element => {
          try {
            if (element.parentNode && !document.body.contains(element) && 
                element !== document.body && element !== document.documentElement) {
              element.parentNode.removeChild(element);
            }
          } catch (e) {
            try {
              element.remove();
            } catch (e2) {
              // Ignore all errors
            }
          }
        });
      } catch (e) {
        // Ignore cleanup errors
      }
    };

    const handleUnhandledRejection = (event) => {
      console.error('Unhandled promise rejection:', event.reason);
      
      // Same aggressive cleanup
      try {
        const allRadixNodes = document.querySelectorAll('[data-radix-*]');
        allRadixNodes.forEach(node => {
          try {
            if (node.parentNode) {
              node.parentNode.removeChild(node);
            }
          } catch (e) {
            try {
              node.remove();
            } catch (e2) {
              // Ignore all errors
            }
          }
        });
        
        const highZIndexNodes = document.querySelectorAll('[style*="z-index"]');
        highZIndexNodes.forEach(node => {
          try {
            if (node.parentNode && !document.body.contains(node)) {
              node.parentNode.removeChild(node);
            }
          } catch (e) {
            try {
              node.remove();
            } catch (e2) {
              // Ignore all errors
            }
          }
        });
        
        const allDivs = document.querySelectorAll('div');
        allDivs.forEach(div => {
          try {
            if (div.parentNode && !document.body.contains(div) && 
                (div.style.position === 'fixed' || div.style.zIndex > 1000)) {
              div.parentNode.removeChild(div);
            }
          } catch (e) {
            try {
              div.remove();
            } catch (e2) {
              // Ignore all errors
            }
          }
        });
        
        const allElements = document.querySelectorAll('*');
        allElements.forEach(element => {
          try {
            if (element.parentNode && !document.body.contains(element) && 
                element !== document.body && element !== document.documentElement) {
              element.parentNode.removeChild(element);
            }
          } catch (e) {
            try {
              element.remove();
            } catch (e2) {
              // Ignore all errors
            }
          }
        });
      } catch (e) {
        // Ignore cleanup errors
      }
    };

    // Very frequent cleanup of orphaned nodes
    const cleanupInterval = setInterval(() => {
      try {
        // Clean up all problematic nodes every second
        const allRadixNodes = document.querySelectorAll('[data-radix-*]');
        allRadixNodes.forEach(node => {
          try {
            if (node.parentNode) {
              node.parentNode.removeChild(node);
            }
          } catch (e) {
            try {
              node.remove();
            } catch (e2) {
              // Ignore all errors
            }
          }
        });
        
        const highZIndexNodes = document.querySelectorAll('[style*="z-index"]');
        highZIndexNodes.forEach(node => {
          try {
            if (node.parentNode && !document.body.contains(node)) {
              node.parentNode.removeChild(node);
            }
          } catch (e) {
            try {
              node.remove();
            } catch (e2) {
              // Ignore all errors
            }
          }
        });
        
        const allDivs = document.querySelectorAll('div');
        allDivs.forEach(div => {
          try {
            if (div.parentNode && !document.body.contains(div) && 
                (div.style.position === 'fixed' || div.style.zIndex > 1000)) {
              div.parentNode.removeChild(div);
            }
          } catch (e) {
            try {
              div.remove();
            } catch (e2) {
              // Ignore all errors
            }
          }
        });
        
        const allElements = document.querySelectorAll('*');
        allElements.forEach(element => {
          try {
            if (element.parentNode && !document.body.contains(element) && 
                element !== document.body && element !== document.documentElement) {
              element.parentNode.removeChild(element);
            }
          } catch (e) {
            try {
              element.remove();
            } catch (e2) {
              // Ignore all errors
            }
          }
        });
      } catch (e) {
        // Ignore cleanup errors
      }
    }, 1000); // Clean up every second

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      clearInterval(cleanupInterval);
    };
  }, []);

  return (
    <>
      <Pages />
      <Toaster />
    </>
  )
}

export default App 