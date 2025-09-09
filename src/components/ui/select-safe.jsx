import React, { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';
import { Input } from './input';
import { Label } from './label';

const SelectSafe = ({ 
  value, 
  onValueChange, 
  placeholder, 
  options, 
  className,
  fallbackLabel = "או הקלד את השם:"
}) => {
  const [hasError, setHasError] = useState(false);
  const [fallbackValue, setFallbackValue] = useState(value || '');
  const [isMounted, setIsMounted] = useState(false);

  // Ensure component is mounted before rendering Select
  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);

  const handleSelectChange = (newValue) => {
    try {
      if (typeof onValueChange === 'function') {
        onValueChange(newValue);
        setFallbackValue(newValue);
      }
    } catch (error) {
      console.error('Select error:', error);
      setHasError(true);
    }
  };

  const handleInputChange = (e) => {
    try {
      const newValue = e.target.value;
      setFallbackValue(newValue);
      if (typeof onValueChange === 'function') {
        onValueChange(newValue);
      }
    } catch (error) {
      console.error('Input change error:', error);
    }
  };

  // If there's an error or component isn't mounted, show only input
  if (hasError || !isMounted) {
    return (
      <div className="space-y-2">
        <Label className="text-white/70 text-sm">{fallbackLabel}</Label>
        <Input
          placeholder={placeholder}
          value={fallbackValue}
          onChange={handleInputChange}
          className={`bg-white/10 border-white/20 text-white placeholder:text-white/50 text-sm ${className || ''}`}
        />
      </div>
    );
  }

  // Try to render Select, but catch any errors
  try {
    return (
      <div className="space-y-2">
        <Select 
          value={value} 
          onValueChange={handleSelectChange}
        >
          <SelectTrigger className={`bg-white/10 border-white/20 text-white ${className || ''}`}>
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {Array.isArray(options) && options.map((option) => (
              <SelectItem key={option.value || option.code} value={option.value || option.code}>
                <div className="flex items-center gap-2">
                  {option.icon && <span>{option.icon}</span>}
                  <span>{option.label || option.name}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        {/* Fallback input */}
        <div className="mt-2">
          <Label className="text-white/70 text-sm">{fallbackLabel}</Label>
          <Input
            placeholder={placeholder}
            value={fallbackValue}
            onChange={handleInputChange}
            className={`bg-white/10 border-white/20 text-white placeholder:text-white/50 text-sm ${className || ''}`}
          />
        </div>
      </div>
    );
  } catch (error) {
    console.error('SelectSafe render error:', error);
    setHasError(true);
    return (
      <div className="space-y-2">
        <Label className="text-white/70 text-sm">{fallbackLabel}</Label>
        <Input
          placeholder={placeholder}
          value={fallbackValue}
          onChange={handleInputChange}
          className={`bg-white/10 border-white/20 text-white placeholder:text-white/50 text-sm ${className || ''}`}
        />
      </div>
    );
  }
};

export default SelectSafe;
