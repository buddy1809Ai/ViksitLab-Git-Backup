import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { getExperimentConfig } from '../config/experimentRegistry';

const ExperimentContext = createContext(null);

/**
 * Universal Experiment Provider
 *
 * ARCHITECTURE RULES:
 * 1. experimentId prop has NO default value. Caller must always supply a valid ID.
 * 2. When experimentId is null/undefined/'', the provider renders a "no experiment
 *    selected" state — it does NOT silently load Newton.
 * 3. All state resets on experimentId change — zero cross-experiment contamination.
 */
export const ExperimentProvider = ({ experimentId, children }) => {
  // Resolve config — returns null when experimentId is empty/invalid
  const config = useMemo(() => getExperimentConfig(experimentId), [experimentId]);

  // Initialise parameters from config (or empty if no config)
  const [parameters, setParameters] = useState(() =>
    config ? config.parameters : []
  );
  const [derived, setDerived] = useState(() =>
    config ? config.computeDerived(config.parameters) : {}
  );
  const [isRunning, setIsRunning] = useState(false);
  const [observations, setObservations] = useState(() =>
    config ? [`Active simulation in ${config.title}`] : ['No experiment selected']
  );

  /**
   * Synchronise ALL state when experimentId changes.
   * This is the contamination-prevention gate: every switch to a new experiment
   * fully resets parameters, derived values, and observations.
   */
  useEffect(() => {
    const nextCfg = getExperimentConfig(experimentId);
    if (nextCfg) {
      setParameters([...nextCfg.parameters]);
      setDerived(nextCfg.computeDerived(nextCfg.parameters));
      setIsRunning(false);
      setObservations([`Active simulation in ${nextCfg.title}`]);
    } else {
      setParameters([]);
      setDerived({});
      setIsRunning(false);
      setObservations(['No experiment selected']);
    }
  }, [experimentId]);

  const updateParameter = (id, value) => {
    if (!config) return;
    setParameters(prev => {
      const updated = prev.map(p => p.id === id ? { ...p, value } : p);
      setDerived(config.computeDerived(updated));
      return updated;
    });
  };

  const resetParameters = () => {
    if (!config) return;
    setParameters([...config.parameters]);
    setDerived(config.computeDerived(config.parameters));
    setIsRunning(false);
    setObservations([`Active simulation in ${config.title}`]);
  };

  /**
   * contextPayload — the object sent to the AI on every request.
   * Contains the CURRENT experiment, CURRENT live parameters, CURRENT derived values.
   * This is the single source of truth for AI context.
   */
  const contextPayload = useMemo(() => {
    if (!config) {
      return null; // AI will not be invoked without a valid experiment
    }
    return {
      experiment: {
        id: config.id,
        title: config.title,
        subject: config.subject,
        difficulty: config.difficulty,
        objective: config.objective,
        theory: config.theory,
        formula: config.formula,
        procedure: config.procedure || [],
        modelPath: config.modelPath
      },
      simulation: {
        isRunning,
        parameters: parameters.map(p => ({
          id: p.id,
          name: p.name,
          value: p.value,
          unit: p.unit,
          min: p.min,
          max: p.max
        })),
        derived,
        observations
      },
      student: {
        level: 'intermediate'
      }
    };
  }, [config, parameters, derived, isRunning, observations]);

  const value = {
    experimentId: config?.id ?? null,
    config,                // null when no experiment selected
    parameters,
    derived,
    isRunning,
    observations,
    setIsRunning,
    updateParameter,
    resetParameters,
    setObservations,
    contextPayload         // null when no experiment selected
  };

  return (
    <ExperimentContext.Provider value={value}>
      {children}
    </ExperimentContext.Provider>
  );
};

export const useExperiment = () => {
  return useContext(ExperimentContext);
};

export default ExperimentContext;
