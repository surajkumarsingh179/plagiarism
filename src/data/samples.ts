export interface SamplePaper {
  id: string;
  title: string;
  category: string;
  description: string;
  text: string;
}

export const samplePapers: SamplePaper[] = [
  {
    id: "sample_ai_medical",
    title: "Deep Neural Networks for Medical Imaging Dynamics and Computed Tomography Classification",
    category: "AI & Medicine (High AI Probability & Direct Overlaps)",
    description: "Contains direct copying from general technical baselines and repetitive transition words characteristic of ChatGPT.",
    text: `Deep Neural Networks for Medical Imaging Dynamics and Computed Tomography Classification

Abstract
Computed tomography (CT) serves as a pivotal cornerstone of diagnostic radiology. In this work, we delve into the core architectures of convolutional networks to classification and segmenting medical image structures. The standard baseline is analyzed.

Introduction
Deep neural networks have revolutionized the field of medical imaging in recent years. Specifically, computed tomography (CT) classification has seen significant performance increments due to advanced layers. Historically, convolutional neural networks (CNNs) were standardly applied. However, transfer learning methods are now standardly agreed to be highly robust. It is well known that convolutional networks are exceptionally suitable for identifying structural anomalies in chest CT scans. Indeed, deep learning has matured to a level where artificial intelligence models can now equal or exceed human radiologist performance in several specific detection pipelines.

Methodology
In this methodology, we analyze several CNN architectures. We standardly configure a 50-layer deep neural network with residual branches.
Furthermore, we define several preprocessing steps. Crucial transformations such as scaling and rotation are applied to the dataset during train loops.
Moreover, the learning rate decay is controlled dynamically by monitoring the verification loss bounds.
Furthermore, we configure stochastic gradient descent with standard momentum terms. Crucial roles are played by the pooling steps in limiting the dimensional size.

Results and Clinical Discussion
Our experiments prove that our model achieves ninety-eight percent test accuracy on chest tomographies. It is important to note that transfer learning speeds translation metrics.
Furthermore, this facilitates faster clinical classification rates, rendering diagnostic assistance reliable for urgent emergency procedures.
In conclusion, Deep Neural Networks are becoming a core pillar of medical classification structures, paving the way for advanced algorithmic diagnosis frameworks.

References
[1] LeCun, Y., Bengio, Y., & Hinton, G. (2015). Deep learning. Nature, 521(7553), 436-444.
`
  },
  {
    id: "sample_clean_blockchain",
    title: "On the Cryptographic Security of Decentralized Staking Protocols in BFT Blockchains",
    category: "Blockchain Security (Pristine Original, Correct Citation)",
    description: "A highly written, technically dense draft with proper, functional citations showing high unique content.",
    text: `On the Cryptographic Security of Decentralized Staking Protocols in BFT Blockchains

Abstract
Decentralized staking consensus mechanisms require robust cryptographic safeguards to prevent systemic cartels and validation collusion. This paper analyzes Byzantine Fault Tolerance (BFT) constraints under adversarial stake distributions.

1. Background and State of the Art
Modern Proof-of-Stake (PoS) consensus designs depend heavily on economic disincentives to enforce proper block proposal behavior [1]. To defend against long-range forks and sybil-based voting monopolies, BFT family protocols employ cryptographically verifiable consensus weights tied rigidly to staking stakes. Rather than solving computational puzzles, validators secure states by locking capital. Byzantine thresholds are usually formalised around stake weights, assuming at least two-thirds of the total stake belongs to honest network nodes (Lamport et al., 1982).

2. Validation Mechanics and Adversarial Stake Profiles
Let S be the total active staking pool. A validator node v is allocated stake weight w_v in S. Under classic consensus rules, a block achieves finality when it accumulates signatures totaling more than 2/3 * S [2]. Under an adversarial profile where a single colluding cartel controls alpha > 1/3, liveness can be permanently disrupted by withholding consensus votes. As mathematically demonstrated by Buterin (2018), such economic cartels can maintain persistent forks unless slashing rules are strictly programmatically executed.

3. Slashing and Liveness Analysis
To resolve coordination deadlocks without introducing centralized manual checkpoints, we propose an automated stake-slashing rule. Staking nodes that display provable dual-signature voting patterns on conflicting forks have their locked assets burned. This economic penalty guarantees that stake-weight distributions shift dynamically back into stable Byzantine bounds.

References
[1] Buterin, V. (2018). Casper the Friendly Gadget: Practical Economic Consensus. Ethereum Research Whitepaper, 2-15.
[2] Lamport, L., Shostak, R., & Pease, M. (1982). The Byzantine Generals Problem. ACM Transactions on Programming Languages, 4(3), 382-401.
`
  },
  {
    id: "sample_paraphrase_microplastic",
    title: "Assessment of Microplastic Adsorption Ratios and Chemical Transfer Kinetics in Marine Ecosystems",
    category: "Oceanic Ecology (Paraphrased with Missing References)",
    description: "Contains severe paraphrasing from external reports and references that are missing or formatted incorrectly.",
    text: `Assessment of Microplastic Adsorption Ratios and Chemical Transfer Kinetics in Marine Ecosystems

Abstract
Microplastics present in coastal waters adsorb persist organic pollutants (POPs) are transported inside marine trophic chains. This research measures chemical adsorption metrics.

Introduction
Global plastic waste accumulation in marine habitats represents an ongoing ecological threat. Microscopic plastics are highly capable of absorbing hydrophobic organic toxicants from surrounding coastal waters (Ames, 2018). Once inside pelagic zones, these contaminated particles are ingested by low-trophic organisms, provoking toxic biological accumulation. However, quantitative kinetic rates of organic toxin adsorption and desorption under varying ocean salinities remain poorly understood in modern toxicology books.

Mechanisms of Chemical Accumulation
Polyethylene and polypropylene fragments exhibit prominent affinity bounds for organic toxins like polychlorinated biphenyls (PCBs). Some research standardly states that the partition coefficients increase in colder marine environments, amplifying toxicological risks. 
Furthermore, we observe that the chemical kinetics represent typical adsorption slopes.
It has been standardly claimed by researchers that adsorption follows standard Langmuir model boundaries, though some experimental trials deviate severely because of biofilm growth on biological membranes.

Academic Discussion
To evaluate trophic bio-amplification, we surveyed chemical ratios across lower-trophic zooplankton up to apex aquatic predators. While bio-concentration is evident in secondary consumers, standard references fail to document the full path of chemical transfer through systemic biological layers [4].
Ames and Smith (2020) demonstrated critical chemical transfer ratios, but the full scope remains a subject of ongoing debate.

References
[1] Wright, S. L., Thompson, R. C., & Galloway, T. S. (2013). The physical impacts of microplastics on marine organisms: a review. Environmental Pollution, 178, 483-492.
`
  }
];
