import React, { useRef } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// LabReportViewer — Professional University-Grade Laboratory Report Viewer & PDF
// ─────────────────────────────────────────────────────────────────────────────
const LabReportViewer = ({ report, onClose, experimentTitle }) => {
  const printRef = useRef(null);

  if (!report) return null;

  const {
    title, subject, studentName = 'Student',
    objective, theory, formula, variables = {}, setup, procedure = [],
    parameters = [], observations = [], observationTable = [], calculations = [],
    results = [], analysis, errors = [], conclusion, learningSummary,
    aiLearningAnalysis = {}
  } = report;

  const date = report.date || new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });

  // ── PDF Export via jsPDF ───────────────────────────────────────────────────
  const handleDownloadPDF = async () => {
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

      const margin = 16;
      const pageW = doc.internal.pageSize.getWidth();
      const maxW = pageW - margin * 2;
      let y = margin;

      const checkPageBreak = (neededSpace = 12) => {
        if (y + neededSpace > 275) {
          doc.addPage();
          y = margin;
        }
      };

      const addText = (text, { size = 10, bold = false, color = [30, 30, 50], indent = 0 } = {}) => {
        doc.setFontSize(size);
        doc.setFont('helvetica', bold ? 'bold' : 'normal');
        doc.setTextColor(...color);
        const lines = doc.splitTextToSize(String(text), maxW - indent);
        lines.forEach(line => {
          checkPageBreak(6);
          doc.text(line, margin + indent, y);
          y += size * 0.42;
        });
        y += 1.5;
      };

      const addSectionHeader = (number, heading) => {
        checkPageBreak(14);
        y += 3;
        doc.setFillColor(240, 248, 255);
        doc.roundedRect(margin, y - 4, maxW, 7, 1.5, 1.5, 'F');
        doc.setFontSize(10.5);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0, 102, 153);
        doc.text(`${number}. ${heading}`, margin + 3, y + 1);
        y += 6;
      };

      // Header Block
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, pageW, 24, 'F');
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 225, 217);
      doc.text('VIKSITLAB VIRTUAL LABORATORY', margin, 11);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(203, 213, 225);
      doc.text('ACADEMIC PRACTICAL REPORT', margin, 17);

      y = 30;

      // Metadata Table
      addText(`Experiment: ${title || experimentTitle || 'Laboratory Report'}`, { size: 12, bold: true, color: [15, 23, 42] });
      addText(`Subject: ${subject || 'Science'}   |   Student: ${studentName}   |   Date: ${date}`, { size: 9, color: [100, 116, 139] });

      doc.setDrawColor(203, 213, 225);
      doc.line(margin, y, pageW - margin, y);
      y += 4;

      // Section 1: Objective
      addSectionHeader(1, 'Objective');
      addText(objective || '—');

      // Section 2: Theoretical Principle
      addSectionHeader(2, 'Theoretical Principle');
      addText(theory || '—');

      // Section 3: Governing Formula / Equations
      addSectionHeader(3, 'Governing Formula / Equations');
      addText(formula || '—', { size: 11, bold: true, color: [0, 80, 120], indent: 2 });

      // Section 4: Experimental Variables
      addSectionHeader(4, 'Experimental Variables');
      if (variables.independent && variables.independent.length > 0) {
        addText(`• Independent Variables: ${variables.independent.join(', ')}`, { indent: 2 });
      }
      if (variables.dependent && variables.dependent.length > 0) {
        addText(`• Dependent Variables: ${variables.dependent.join(', ')}`, { indent: 2 });
      }
      if (variables.controlled && variables.controlled.length > 0) {
        addText(`• Controlled Variables: ${variables.controlled.join(', ')}`, { indent: 2 });
      }

      // Section 5: Experimental Setup
      addSectionHeader(5, 'Experimental Apparatus & Setup');
      addText(setup || `Interactive 3D laboratory setup with digital measurement sensors.`, { indent: 2 });

      // Section 6: Procedure
      addSectionHeader(6, 'Procedure Steps');
      (Array.isArray(procedure) ? procedure : [procedure]).forEach((step, i) => {
        addText(`${i + 1}. ${step}`, { indent: 2 });
      });

      // Section 7: Observations & Data Table
      addSectionHeader(7, 'Observations & Telemetry Data');
      if (observationTable && observationTable.length > 0) {
        checkPageBreak(25);
        // Table Header
        doc.setFillColor(230, 240, 250);
        doc.rect(margin, y, maxW, 6, 'F');
        doc.setFontSize(8.5);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(30, 41, 59);
        doc.text('Parameter Name', margin + 3, y + 4);
        doc.text('Measured Value', margin + 70, y + 4);
        doc.text('Unit', margin + 115, y + 4);
        doc.text('Status', margin + 145, y + 4);
        y += 7;

        observationTable.forEach((row) => {
          checkPageBreak(6);
          doc.setFontSize(8.5);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(51, 65, 85);
          doc.text(row.parameter || '—', margin + 3, y + 3.5);
          doc.text(String(row.value || '—'), margin + 70, y + 3.5);
          doc.text(row.unit || '—', margin + 115, y + 3.5);
          doc.text(row.status || 'Active', margin + 145, y + 3.5);
          doc.setDrawColor(241, 245, 249);
          doc.line(margin, y + 5, pageW - margin, y + 5);
          y += 5.5;
        });
        y += 2;
      }

      (Array.isArray(observations) ? observations : [observations]).forEach(o => {
        addText(`• ${o}`, { indent: 2 });
      });

      // Section 8: Live Parameters State
      addSectionHeader(8, 'Active Parameter Configuration');
      (Array.isArray(parameters) ? parameters : [parameters]).forEach(p => {
        addText(`• ${p}`, { indent: 2 });
      });

      // Section 9: Step-by-Step Calculations
      addSectionHeader(9, 'Mathematical Calculations & Derivations');
      (Array.isArray(calculations) ? calculations : [calculations]).forEach(c => {
        addText(`  ${c}`, { bold: true, color: [0, 90, 130], indent: 2 });
      });

      // Section 10: Quantitative Results
      addSectionHeader(10, 'Experimental Results');
      (Array.isArray(results) ? results : [results]).forEach(r => {
        addText(`• ${r}`, { indent: 2, bold: true });
      });

      // Section 11: Scientific Analysis
      addSectionHeader(11, 'Scientific Analysis & Discussion');
      addText(analysis || `The empirical simulation demonstrates high fidelity with theoretical mathematical modeling.`);

      // Section 12: Sources of Error
      addSectionHeader(12, 'Potential Sources of Error');
      (Array.isArray(errors) ? errors : [errors]).forEach(e => {
        addText(`• ${e}`, { indent: 2 });
      });

      // Section 13: Conclusion
      addSectionHeader(13, 'Conclusion');
      addText(conclusion || '—');

      // Section 14: Learning Summary
      addSectionHeader(14, 'Student Learning Summary');
      addText(learningSummary || '—');

      // Section 15: AI Learning Analysis
      if (aiLearningAnalysis && (aiLearningAnalysis.conceptStrengths || aiLearningAnalysis.recommendations)) {
        addSectionHeader(15, 'AI Learning & Mastery Assessment');
        if (aiLearningAnalysis.conceptStrengths) {
          addText(`• Concept Strengths: ${aiLearningAnalysis.conceptStrengths.join(', ')}`, { indent: 2 });
        }
        if (aiLearningAnalysis.recommendations) {
          addText(`• Suggested Next Steps: ${aiLearningAnalysis.recommendations.join('; ')}`, { indent: 2 });
        }
      }

      // Page numbers footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(`ViksitLab AI Virtual Laboratory  •  ${title || experimentTitle}  •  Page ${i} of ${pageCount}`, pageW / 2, 288, { align: 'center' });
      }

      const filename = `ViksitLab_${(title || experimentTitle || 'Report').replace(/[^a-zA-Z0-9]/g, '_')}_Report.pdf`;
      doc.save(filename);
    } catch (err) {
      console.error('[LabReport] PDF export failed:', err);
      alert('PDF generation encountered an issue. Try TXT download.');
    }
  };

  // ── TXT Export ─────────────────────────────────────────────────────────────
  const handleDownloadTXT = () => {
    const lines = [
      `================================================================`,
      `VIKSITLAB VIRTUAL LABORATORY - FORMAL ACADEMIC REPORT`,
      `================================================================`,
      `Experiment: ${title || experimentTitle || '—'}`,
      `Subject:    ${subject || 'Science'}`,
      `Student:    ${studentName}`,
      `Date:       ${date}`,
      ``,
      `1. OBJECTIVE`,
      objective || '—',
      ``,
      `2. THEORETICAL PRINCIPLE`,
      theory || '—',
      ``,
      `3. GOVERNING FORMULA / EQUATIONS`,
      formula || '—',
      ``,
      `4. EXPERIMENTAL VARIABLES`,
      ...(variables.independent ? [`  • Independent: ${variables.independent.join(', ')}`] : []),
      ...(variables.dependent ? [`  • Dependent:   ${variables.dependent.join(', ')}`] : []),
      ...(variables.controlled ? [`  • Controlled:  ${variables.controlled.join(', ')}`] : []),
      ``,
      `5. EXPERIMENTAL SETUP`,
      setup || 'Digital 3D simulation calibrated with mathematical solvers.',
      ``,
      `6. PROCEDURE`,
      ...(procedure.map((s, i) => `  ${i + 1}. ${s}`)),
      ``,
      `7. OBSERVATIONS`,
      ...(observations.map((o, i) => `  ${i + 1}. ${o}`)),
      ``,
      `8. LIVE PARAMETERS`,
      ...(parameters.map(p => `  • ${p}`)),
      ``,
      `9. CALCULATIONS`,
      ...(calculations.map(c => `  ${c}`)),
      ``,
      `10. RESULTS`,
      ...(results.map(r => `  • ${r}`)),
      ``,
      `11. ANALYSIS & DISCUSSION`,
      analysis || '—',
      ``,
      `12. SOURCES OF ERROR`,
      ...(errors.map(e => `  • ${e}`)),
      ``,
      `13. CONCLUSION`,
      conclusion || '—',
      ``,
      `14. LEARNING SUMMARY`,
      learningSummary || '—',
      ``,
      `15. AI LEARNING ANALYSIS`,
      ...(aiLearningAnalysis.conceptStrengths ? [`  • Strengths: ${aiLearningAnalysis.conceptStrengths.join(', ')}`] : []),
      ...(aiLearningAnalysis.recommendations ? [`  • Recommendations: ${aiLearningAnalysis.recommendations.join('; ')}`] : []),
      ``,
      `================================================================`,
      `Generated by ViksitLab AI Virtual Laboratory (https://viksitlab.in)`,
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `ViksitLab_${(title || experimentTitle || 'Report').replace(/[^a-zA-Z0-9]/g, '_')}_Report.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  };

  const Section = ({ number, title, children }) => (
    <div style={{ marginBottom: '1.25rem' }}>
      <h3 style={{
        fontSize: '0.78rem', fontWeight: 700, color: '#38bdf8', textTransform: 'uppercase',
        letterSpacing: '0.05em', marginBottom: '0.45rem', display: 'flex', alignItems: 'center', gap: '0.45rem'
      }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '22px', height: '22px',
          borderRadius: '6px', background: 'rgba(0,225,217,0.15)', fontSize: '0.7rem', color: '#00e1d9', fontWeight: 800
        }}>
          {number}
        </span>
        {title}
      </h3>
      <div style={{ paddingLeft: '0.5rem' }}>{children}</div>
    </div>
  );

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)',
      zIndex: 9999, overflowY: 'auto', display: 'flex', justifyContent: 'center', alignItems: 'flex-start',
      padding: '1.5rem 1rem'
    }}>
      <div style={{
        width: '100%', maxWidth: '780px', background: '#0b1120',
        border: '1px solid rgba(0, 225, 217, 0.3)', borderRadius: '16px',
        boxShadow: '0 25px 60px rgba(0,0,0,0.7)', overflow: 'hidden'
      }}>
        {/* Top Action Toolbar */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem',
          padding: '0.85rem 1.25rem', borderBottom: '1px solid rgba(255,255,255,0.08)',
          background: 'rgba(15, 23, 42, 0.9)'
        }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.92rem', color: '#f8fafc' }}>📄 Academic Laboratory Report</div>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{title || experimentTitle} • {date}</div>
          </div>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <button
              type="button"
              onClick={handleDownloadPDF}
              style={{
                padding: '0.35rem 0.75rem', borderRadius: '6px', cursor: 'pointer', fontWeight: 700, fontSize: '0.75rem',
                background: 'linear-gradient(90deg, #00e1d9, #38bdf8)', color: '#0f172a', border: 'none'
              }}
            >
              ⬇ Download PDF
            </button>
            <button
              type="button"
              onClick={handleDownloadTXT}
              style={{
                padding: '0.35rem 0.65rem', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, fontSize: '0.75rem',
                background: 'rgba(255,255,255,0.05)', color: '#cbd5e1', border: '1px solid rgba(255,255,255,0.12)'
              }}
            >
              ⬇ TXT
            </button>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '0.35rem 0.65rem', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, fontSize: '0.75rem',
                background: 'rgba(239, 68, 68, 0.1)', color: '#fca5a5', border: '1px solid rgba(239, 68, 68, 0.25)'
              }}
            >
              ✕ Close
            </button>
          </div>
        </div>

        {/* Formal Report Paper View */}
        <div ref={printRef} style={{ padding: '1.5rem 1.75rem', background: '#0f172a', color: '#e2e8f0', fontSize: '0.84rem' }}>
          {/* Header */}
          <div style={{ borderBottom: '2px solid rgba(0, 225, 217, 0.3)', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#00e1d9', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              ViksitLab AI Virtual Laboratory
            </div>
            <h1 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#f8fafc', margin: '0.2rem 0' }}>
              {title || experimentTitle || 'Laboratory Report'}
            </h1>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              Subject: <strong style={{ color: '#e2e8f0' }}>{subject || 'Science'}</strong>  •  Student: <strong style={{ color: '#e2e8f0' }}>{studentName}</strong>  •  Date: {date}
            </div>
          </div>

          <Section number="1" title="Objective">
            <p style={{ margin: 0, lineHeight: 1.6 }}>{objective}</p>
          </Section>

          <Section number="2" title="Theoretical Principle">
            <p style={{ margin: 0, lineHeight: 1.6 }}>{theory}</p>
          </Section>

          <Section number="3" title="Governing Formula / Equations">
            <div style={{ background: 'rgba(0, 225, 217, 0.05)', border: '1px solid rgba(0, 225, 217, 0.2)', padding: '0.6rem 0.85rem', borderRadius: '8px', fontFamily: 'monospace', fontSize: '0.95rem', fontWeight: 700, color: '#00e1d9' }}>
              {formula}
            </div>
          </Section>

          <Section number="4" title="Experimental Variables">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '0.5rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <strong style={{ color: '#38bdf8', fontSize: '0.72rem' }}>Independent:</strong>
                <div style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>{variables.independent?.join(', ') || 'Modulated control'}</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '0.5rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <strong style={{ color: '#38bdf8', fontSize: '0.72rem' }}>Dependent:</strong>
                <div style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>{variables.dependent?.join(', ') || 'Measured output'}</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '0.5rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <strong style={{ color: '#38bdf8', fontSize: '0.72rem' }}>Controlled:</strong>
                <div style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>{variables.controlled?.join(', ') || 'System constants'}</div>
              </div>
            </div>
          </Section>

          <Section number="5" title="Experimental Setup">
            <p style={{ margin: 0, lineHeight: 1.6 }}>{setup}</p>
          </Section>

          <Section number="6" title="Procedure Steps">
            <ol style={{ paddingLeft: '1.1rem', margin: 0 }}>
              {procedure.map((step, i) => (
                <li key={i} style={{ marginBottom: '0.3rem', lineHeight: 1.5 }}>{step}</li>
              ))}
            </ol>
          </Section>

          <Section number="7" title="Observations & Telemetry Table">
            {observationTable && observationTable.length > 0 && (
              <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '0.6rem', fontSize: '0.78rem' }}>
                <thead>
                  <tr style={{ background: 'rgba(0, 225, 217, 0.1)', color: '#00e1d9', textAlign: 'left' }}>
                    <th style={{ padding: '0.4rem 0.6rem', border: '1px solid rgba(0, 225, 217, 0.2)' }}>Parameter</th>
                    <th style={{ padding: '0.4rem 0.6rem', border: '1px solid rgba(0, 225, 217, 0.2)' }}>Value</th>
                    <th style={{ padding: '0.4rem 0.6rem', border: '1px solid rgba(0, 225, 217, 0.2)' }}>Unit</th>
                    <th style={{ padding: '0.4rem 0.6rem', border: '1px solid rgba(0, 225, 217, 0.2)' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {observationTable.map((row, idx) => (
                    <tr key={idx} style={{ background: idx % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent' }}>
                      <td style={{ padding: '0.35rem 0.6rem', border: '1px solid rgba(255,255,255,0.06)' }}>{row.parameter}</td>
                      <td style={{ padding: '0.35rem 0.6rem', border: '1px solid rgba(255,255,255,0.06)', fontWeight: 600, color: '#f8fafc' }}>{row.value}</td>
                      <td style={{ padding: '0.35rem 0.6rem', border: '1px solid rgba(255,255,255,0.06)', color: '#94a3b8' }}>{row.unit}</td>
                      <td style={{ padding: '0.35rem 0.6rem', border: '1px solid rgba(255,255,255,0.06)', color: '#22c55e' }}>{row.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <ul style={{ paddingLeft: '1.1rem', margin: 0 }}>
              {observations.map((o, idx) => (
                <li key={idx} style={{ marginBottom: '0.25rem' }}>{o}</li>
              ))}
            </ul>
          </Section>

          <Section number="8" title="Active Parameter State">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {parameters.map((p, idx) => (
                <span key={idx} style={{ background: 'rgba(255,255,255,0.04)', padding: '0.2rem 0.5rem', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.08)', fontSize: '0.76rem' }}>
                  {p}
                </span>
              ))}
            </div>
          </Section>

          <Section number="9" title="Mathematical Calculations">
            <div style={{ background: 'rgba(0, 225, 217, 0.04)', border: '1px solid rgba(0, 225, 217, 0.15)', borderRadius: '8px', padding: '0.6rem 0.85rem' }}>
              {calculations.map((c, idx) => (
                <div key={idx} style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#38bdf8', marginBottom: '0.25rem' }}>
                  {c}
                </div>
              ))}
            </div>
          </Section>

          <Section number="10" title="Results">
            <ul style={{ paddingLeft: '1.1rem', margin: 0, fontWeight: 600, color: '#f8fafc' }}>
              {results.map((r, idx) => (
                <li key={idx} style={{ marginBottom: '0.25rem' }}>{r}</li>
              ))}
            </ul>
          </Section>

          <Section number="11" title="Scientific Analysis & Discussion">
            <p style={{ margin: 0, lineHeight: 1.6 }}>{analysis}</p>
          </Section>

          <Section number="12" title="Sources of Error">
            <ul style={{ paddingLeft: '1.1rem', margin: 0, color: '#94a3b8' }}>
              {errors.map((e, idx) => (
                <li key={idx} style={{ marginBottom: '0.25rem' }}>{e}</li>
              ))}
            </ul>
          </Section>

          <Section number="13" title="Conclusion">
            <p style={{ margin: 0, lineHeight: 1.6 }}>{conclusion}</p>
          </Section>

          <Section number="14" title="Learning Summary">
            <div style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: '8px', padding: '0.6rem 0.85rem', color: '#a7f3d0' }}>
              {learningSummary}
            </div>
          </Section>

          {aiLearningAnalysis && (
            <Section number="15" title="AI Learning & Mastery Assessment">
              <div style={{ background: 'rgba(56, 189, 248, 0.08)', border: '1px solid rgba(56, 189, 248, 0.25)', borderRadius: '8px', padding: '0.6rem 0.85rem' }}>
                {aiLearningAnalysis.conceptStrengths && (
                  <div style={{ marginBottom: '0.35rem' }}>
                    <strong style={{ color: '#38bdf8' }}>Identified Strengths:</strong> {aiLearningAnalysis.conceptStrengths.join(', ')}
                  </div>
                )}
                {aiLearningAnalysis.recommendations && (
                  <div>
                    <strong style={{ color: '#38bdf8' }}>Target Recommendations:</strong> {aiLearningAnalysis.recommendations.join('; ')}
                  </div>
                )}
              </div>
            </Section>
          )}

          {/* Footer */}
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.85rem', marginTop: '1.5rem', textAlign: 'center', fontSize: '0.7rem', color: '#64748b' }}>
            Generated by ViksitLab AI Virtual Laboratory • Authenticated Academic Practical Report
          </div>
        </div>
      </div>
    </div>
  );
};

export default LabReportViewer;
