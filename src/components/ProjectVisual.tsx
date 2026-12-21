import React, { useState } from 'react';
import { Cpu, Activity, CheckCircle2, Layers, Zap } from 'lucide-react';

interface ProjectVisualProps {
  index: number;
}

const SCHEMATICS = [
  {
    badge: 'COMPLETED RESEARCH PIPELINE · EFFICIENTNET-B3',
    nodes: [
      { stage: '01 / Input Pipeline', title: 'Leaf RGB Frame (260×260)', metric: '54,306 PlantVillage Images · 38 Classes' },
      { stage: '02 / Feature Backbone', title: 'EfficientNet-B3 Transfer Learning', metric: '37,993 Train / 8,158 Val / 8,155 Test' },
      { stage: '03 / Classification Head', title: '38-Class Softmax Output', metric: 'Class-Imbalance & LR Scheduling Analysis' }
    ],
    simulationLabel: 'Inspect Dataset Partition',
    simulationResult: 'PlantVillage Split Verified: 37,993 Train · 8,158 Validation · 8,155 Test across 38 Crop-Disease Categories'
  },
  {
    badge: 'HARDWARE PROTOTYPE · 2026 PATENT APPLICATION FILED',
    nodes: [
      { stage: '01 / Identification', title: 'RFID Garment Tag & Sensor Array', metric: 'SPI Bus · Tag UID Detection' },
      { stage: '02 / Control Logic', title: 'ESP32 State-Machine Controller', metric: 'MicroPython / Embedded C++' },
      { stage: '03 / Actuation', title: 'Slot Indexing & Environment Log', metric: 'Compartment State Tracking' }
    ],
    simulationLabel: 'Inspect RFID Workflow',
    simulationResult: 'Tag UID Verified → Compartment Slot Indexed · Environmental Sensor Status Logged'
  },
  {
    badge: 'COMPLETED IOT PROTOTYPE · AQUASENSE TELEMETRY',
    nodes: [
      { stage: '01 / Level Sensing', title: 'Tank Water-Level Sensor Read', metric: 'Calibrated Depth Measurement' },
      { stage: '02 / Edge Controller', title: 'ESP32 Threshold Evaluation', metric: 'High / Low Level Alert Logic' },
      { stage: '03 / Cloud Telemetry', title: 'Ubidots Cloud Dashboard', metric: 'Live Level Telemetry & Alerts' }
    ],
    simulationLabel: 'Inspect Telemetry Flow',
    simulationResult: 'ESP32 Sensor Read → Threshold Checked → Telemetry Packet Logged to Ubidots Dashboard'
  },
  {
    badge: 'COMPLETED EMBEDDED PROTOTYPE · 180° ULTRASONIC RADAR',
    nodes: [
      { stage: '01 / Angular Sweep', title: 'PWM Servo + HC-SR04 Ultrasonic', metric: '0° to 180° Rotational Sweep' },
      { stage: '02 / Range Calculation', title: 'Time-of-Flight Echo Timing', metric: 'Angle & Distance Coordinate Pair' },
      { stage: '03 / Alert Trigger', title: 'Proximity Threshold Check', metric: 'Serial & Telemetry Status Output' }
    ],
    simulationLabel: 'Inspect Sweep Sequence',
    simulationResult: 'Servo Step θ = 0°..180° → Ultrasonic Echo Distance Computed → Proximity Alert Checked'
  },
  {
    badge: 'ONGOING CODE ARCHIVE · C++17 DSA (LCHUB)',
    nodes: [
      { stage: '01 / Problem Modeling', title: 'Arrays, Trees, Graphs & DP', metric: 'Asymptotic Time & Space Analysis' },
      { stage: '02 / Implementation', title: 'Modular C++17 & STL Containers', metric: 'Clean Reference Implementations' },
      { stage: '03 / Multi-Judge Sync', title: 'LeetCode, HackerRank, CodeChef & CF', metric: '218+ Combined Platform Solutions' }
    ],
    simulationLabel: 'Inspect Platform Breakdown',
    simulationResult: 'Verified Totals: 125 LeetCode · 55 HackerRank · 36 CodeChef · 2 Codeforces (218 Total)'
  },
  {
    badge: 'COMPLETED ROBOTICS PROTOTYPE · ARDUINO CONTROL',
    nodes: [
      { stage: '01 / Dual Sensing', title: 'IR Reflectance Array + Front Sonar', metric: 'Track Detection & Obstacle Ranging' },
      { stage: '02 / Motor Control', title: 'Differential PWM Driver Logic', metric: 'Left/Right Wheel Speed Adjustment' },
      { stage: '03 / Safety Stop', title: 'Obstacle Halt & Recovery', metric: 'Closed-Loop Embedded C/C++ Firmware' }
    ],
    simulationLabel: 'Inspect Control Loop',
    simulationResult: 'IR Array Tracks Line → Ultrasonic Checks Clearance → PWM Motor Driver Adjusts Steering'
  }
];

export const ProjectVisual: React.FC<ProjectVisualProps> = ({ index }) => {
  const [simulated, setSimulated] = useState(false);
  const schema = SCHEMATICS[index] || SCHEMATICS[0];

  return (
    <div className="p-5 sm:p-6 bg-[#14130f] text-[#f3eee5] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#35312a] pb-3">
        <div className="flex items-center gap-2 font-mono text-xs text-[#ff6746]">
          <Cpu size={15} />
          <span>{schema.badge}</span>
        </div>

        <button
          type="button"
          onClick={() => setSimulated((v) => !v)}
          className="px-3.5 py-1.5 rounded-full bg-[#ff4f2e] text-[#171511] font-mono text-xs font-semibold hover:bg-[#ff6746] transition-colors cursor-pointer inline-flex items-center gap-1.5"
        >
          <Zap size={13} />
          <span>{schema.simulationLabel}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {schema.nodes.map((node, i) => (
          <div
            key={node.stage}
            className="p-4 rounded-2xl bg-[#1d1b16] border border-[#35312a] relative space-y-1.5"
          >
            <div className="flex items-center justify-between font-mono text-[11px] text-[#ff6746]">
              <span>{node.stage}</span>
              <Layers size={13} className="text-[#8e877b]" />
            </div>
            <div className="text-sm font-bold text-[#f3eee5]">{node.title}</div>
            <div className="font-mono text-xs text-[#bcb5a8]">{node.metric}</div>
            {i < 2 && (
              <div className="hidden md:block absolute -right-2.5 top-1/2 -translate-y-1/2 text-[#ff4f2e] font-mono text-xs z-10">
                →
              </div>
            )}
          </div>
        ))}
      </div>

      {simulated && (
        <div className="p-3.5 rounded-xl bg-[#1f1c17] border border-[#ff4f2e]/50 flex items-center gap-2.5 font-mono text-xs text-[#f3eee5]">
          <CheckCircle2 size={15} className="text-[#4ab986] shrink-0" />
          <span>{schema.simulationResult}</span>
        </div>
      )}
    </div>
  );
};
