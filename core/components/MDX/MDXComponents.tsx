import dynamic from 'next/dynamic';

// Components
import Anchor from '@core/components/Anchor';
import BeforeAfterImage from '@core/components/BeforeAfterImage';
import Blockquote from '@core/components/Blockquote';
import Button from '@core/components/Button';
import Callout from '@core/components/Callout';
import Card from '@core/components/Card';
import Code from '@core/components/Code';
import Details from '@core/components/Details';
import { FootnoteRef, FootnotesList } from '@core/components/Footnotes';
import Fullbleed from '@core/components/Fullbleed';
import H2 from '@core/components/H2';
import InlineCode from '@core/components/InlineCode';
import List from '@core/components/List';
import Pill from '@core/components/Pill';
import Text, { EM, Strong } from '@core/components/Typography';
import VideoPlayer from '@core/components/VideoPlayer';

import SupportCallout from '../Callout/SupportCallout';
// MDX only components
import Image from './Image';

const InlineMath = dynamic(() => import('./InlineMath'));

// Widgets (used in blog post for interactive experiences)
const ClipboardAnimationDetails = dynamic(
  () => import('./Widgets/GuideToFramerMotion/ClipboardAnimationDetails')
);

const SEOStats = dynamic(() => import('./Widgets/SEOStats'));
const FramerMotionPropagation = dynamic(
  () => import('./Widgets/AdvancedFramerMotion/FramerMotionPropagation')
);
const FramerMotionAnimationLayout = dynamic(
  () => import('./Widgets/AdvancedFramerMotion/FramerMotionAnimationLayout')
);
const FramerMotionAnimatePresence = dynamic(
  () => import('./Widgets/AdvancedFramerMotion/FramerMotionAnimatePresence')
);
const SpringPhysics = dynamic(
  () => import('./Widgets/SpringAnimation/SpringPhysics')
);
const HighlightSection = dynamic(
  () => import('./Widgets/Scrollspy/HighlightSection')
);
const AnimationTypes = dynamic(
  () => import('./Widgets/GuideToFramerMotion/AnimationTypes')
);
const Orchestration = dynamic(
  () => import('./Widgets/GuideToFramerMotion/Orchestration')
);
const ThemePicker = dynamic(
  () => import('./Widgets/CSSComposition/ThemePicker')
);
const HSLAShowcase = dynamic(
  () => import('./Widgets/CSSComposition/HSLAShowcase')
);
const PaletteGenerator = dynamic(
  () => import('./Widgets/CSSComposition/PaletteGenerator')
);
const ScrollSpyWidget = dynamic(
  () => import('./Widgets/Scrollspy/ScrollSpyWidget'),
  {
    ssr: false,
    loading: () => <div style={{ width: '100%', height: '705px' }} />,
  }
);
const OpenAIPlayground = dynamic(() => import('./Widgets/OpenAIPlayground'));
const SDFShapes = dynamic(() =>
  import('./Widgets/SDFShapes').then((mod) => mod.SDFShapes)
);
const CubicBezierVisualizer = dynamic(
  () => import('./Widgets/CubicBezierVisualizer')
);
const BezierCurve = dynamic(() => import('./Widgets/BezierCurve'));

const VaporwaveThreejsSandpacks = dynamic(
  () => import('./Widgets/VaporwaveThreejs/Sandpack')
);

const VaporwaveThreejsDisclaimer = dynamic(
  () => import('./Widgets/VaporwaveThreejs/CalloutGPUTier')
);

const FramerMotionLayoutAnimationsBasic = dynamic(
  () => import('./Widgets/FramerMotionLayoutAnimations/Basic')
);

const FramerMotionDistortions = dynamic(
  () => import('./Widgets/FramerMotionLayoutAnimations/Distortions')
);

const FramerMotionLayoutAnimationsLayoutProp = dynamic(
  () => import('./Widgets/FramerMotionLayoutAnimations/LayoutProp')
);

const FramerMotionLayoutAnimationsLayoutPosition = dynamic(
  () => import('./Widgets/FramerMotionLayoutAnimations/LayoutPosition')
);

const FramerMotionLayoutAnimationsSharedLayoutAnimationDetails = dynamic(
  () =>
    import('./Widgets/FramerMotionLayoutAnimations/SharedLayoutAnimationDetails')
);

const FramerMotionLayoutAnimationListLayoutGroup = dynamic(
  () => import('./Widgets/FramerMotionLayoutAnimations/ListLayoutGroup')
);

const FramerMotionLayoutAnimationsTabsLayoutGroup = dynamic(
  () => import('./Widgets/FramerMotionLayoutAnimations/TabsLayoutGroup')
);

const FramerMotionAdvanceReorderExample = dynamic(
  () => import('./Widgets/FramerMotionLayoutAnimations/AdvanceReorderExample')
);

const FramerMotionToastNotificationSandpack = dynamic(
  () => import('./Widgets/FramerMotionLayoutAnimations/SandpackNotification')
);

const FramerMotionTabsSandpack = dynamic(
  () => import('./Widgets/FramerMotionLayoutAnimations/SandpackTabs')
);

const FramerMotionArrowListSandpack = dynamic(
  () => import('./Widgets/FramerMotionLayoutAnimations/SandpackArrowList')
);

const DesignSystemColorTokens = dynamic(
  () => import('./Widgets/DesignSystem/ColorTokens')
);

const DesignSystemMicroInteractionShowcase = dynamic(
  () => import('./Widgets/DesignSystem/MicroInteractionShowcase')
);

const DesignSystemTextShowcase = dynamic(
  () => import('./Widgets/DesignSystem/TextShowcase')
);

const DesignSystemFlexGridShowcase = dynamic(
  () => import('./Widgets/DesignSystem/FlexGridShowcase')
);

const FragmentShaderVisualizer = dynamic(
  () => import('./Widgets/ShaderReactThreeFiber/FragmentShaderVisualizer')
);

const R3FShaderSandpack = dynamic(
  () => import('./Widgets/ShaderReactThreeFiber/Sandpack')
);

const AttributesVisualizer = dynamic(
  () => import('./Widgets/ParticlesReactThreeFiber/AttributesVisualizer')
);

const ParticlesShaderSandpack = dynamic(
  () => import('./Widgets/ParticlesReactThreeFiber/Sandpack')
);

const RGBShiftVisualizer = dynamic(
  () =>
    import('./Widgets/RefractionDispersionReactThreeFiber/RGBShiftVisualizer')
);

const ColorChannelSummary = dynamic(
  () =>
    import('./Widgets/RefractionDispersionReactThreeFiber/ColorChannelSummary')
);

const CosineSimilarity = dynamic(
  () => import('./Widgets/SemanticSearch/CosineSimilarity')
);

const Formatting = dynamic(() => import('./Widgets/SemanticSearch/Formatting'));

const DemoSearch = dynamic(() => import('./Widgets/SemanticSearch/DemoSearch'));

const DemoButton = dynamic(() => import('./Widgets/SemanticSearch/DemoButton'));

const RaymarchingDiagram = dynamic(
  () => import('./Widgets/GlobalIllumination/diagrams/Raymarching')
);

const LightBounceDiagram = dynamic(
  () =>
    import('./Widgets/GlobalIllumination/diagrams/LightBounce/LightBounceDiagram')
);

const BlinnPhongDiagram = dynamic(
  () =>
    import('./Widgets/GlobalIllumination/diagrams/BlinnPhong/BlinnPhongDiagram')
);

const ProbeDiagram = dynamic(
  () => import('./Widgets/GlobalIllumination/diagrams/Probe/ProbeDiagram')
);

const HemisphereSamplingDiagram = dynamic(
  () =>
    import('./Widgets/GlobalIllumination/diagrams/HemisphereSampling/HemisphereSamplingDiagram')
);

const ReflectionDiagram = dynamic(
  () =>
    import('./Widgets/GlobalIllumination/diagrams/Reflection/ReflectionDiagram')
);

const ImageAccumulation = dynamic(
  () => import('./Widgets/GlobalIllumination/playgrounds/ImageAccumulation')
);

const ImageHysteresis = dynamic(
  () => import('./Widgets/GlobalIllumination/playgrounds/ImageHysteresis')
);

const RaymarchingVisualizer = dynamic(
  () => import('./Widgets/Raymarching/RaymarchingVisualizer')
);

const VolumetricRaymarchingVisualizer = dynamic(
  () => import('./Widgets/Raymarching/VolumetricRaymarchingVisualizer')
);

const SobelVisualizer = dynamic(
  () => import('./Widgets/Moebius/SobelVisualizer')
);

const ShadingVisualizer = dynamic(
  () => import('./Widgets/Moebius/ShadingVisualizer')
);

const DitheringVisualizer = dynamic(
  () => import('./Widgets/Retro/DitheringVisualizer')
);

const QuantizationVisualizer = dynamic(
  () => import('./Widgets/Retro/QuantizationVisualizer')
);

const KuwaharaVisualizer = dynamic(
  () => import('./Widgets/PainterlyShaders/KuwaharaVisualizer')
);

const KernelVisualizer = dynamic(
  () => import('./Widgets/PainterlyShaders/KernelVisualizer')
);

const PixelizationVisualizer = dynamic(
  () => import('./Widgets/PostProcessing/PixelizationVisualizer')
);

const ThresholdVisualizer = dynamic(
  () => import('./Widgets/PostProcessing/ThresholdVisualizer')
);

const GridDotsDemo = dynamic(() =>
  import('./Widgets/Halftone/GridDotsDemo').then((mod) => mod.GridDotsDemo)
);

const MoireDemo = dynamic(() =>
  import('./Widgets/Halftone/MoireDemo').then((mod) => mod.MoireDemo)
);

const RingDemo = dynamic(() =>
  import('./Widgets/Halftone/RingDemo').then((mod) => mod.RingDemo)
);

const CMYKHalftoneDemo = dynamic(() =>
  import('./Widgets/Halftone/CMYKHalftoneDemo').then(
    (mod) => mod.CMYKHalftoneDemo
  )
);

const GooeyDemo = dynamic(() =>
  import('./Widgets/Halftone/GooeyDemo').then((mod) => mod.GooeyDemo)
);

const PatternDemo = dynamic(() =>
  import('./Widgets/Halftone/PatternDemo').then((mod) => mod.PatternDemo)
);

const SimpleGridDemo = dynamic(() =>
  import('./Widgets/Halftone/SimpleGridDemo').then((mod) => mod.SimpleGridDemo)
);

const ColorBlending = dynamic(() =>
  import('./Widgets/Halftone/ColorBlending').then((mod) => mod.ColorBlending)
);

const Reflectance = dynamic(() =>
  import('./Widgets/Halftone/Reflectance').then((mod) => mod.Reflectance)
);

const WhiteDots = dynamic(() =>
  import('./Widgets/Halftone/WhiteDots').then((mod) => mod.WhiteDots)
);

const RayleighDensity = dynamic(() =>
  import('./Widgets/AtmosphericScattering/RayleighDensity').then(
    (mod) => mod.RayleighDensity
  )
);

const MieOzoneDensity = dynamic(() =>
  import('./Widgets/AtmosphericScattering/MieOzoneDensity').then(
    (mod) => mod.MieOzoneDensity
  )
);

const Lightmarching = dynamic(() =>
  import('./Widgets/AtmosphericScattering/Lightmarching').then(
    (mod) => mod.Lightmarching
  )
);

const RaySphereIntersect = dynamic(() =>
  import('./Widgets/AtmosphericScattering/diagrams/IntersectionDiagram').then(
    (mod) => mod.RaySphereIntersect
  )
);

const RaySphereIntersectPlanet = dynamic(() =>
  import('./Widgets/AtmosphericScattering/diagrams/IntersectionDiagram').then(
    (mod) => mod.RaySphereIntersectPlanet
  )
);

const Density = dynamic(() =>
  import('./Widgets/AtmosphericScattering/diagrams/SamplingDiagram').then(
    (mod) => mod.Density
  )
);

const LightDensity = dynamic(() =>
  import('./Widgets/AtmosphericScattering/diagrams/SamplingDiagram').then(
    (mod) => mod.LightDensity
  )
);

const TransmittanceLUT = dynamic(() =>
  import('./Widgets/AtmosphericScattering/TransmittanceLUT').then(
    (mod) => mod.TransmittanceLUT
  )
);

const FrameDifferenceDiagram = dynamic(() =>
  import('./Widgets/ShadingMotion/diagrams/MaskDiagrams').then(
    (mod) => mod.FrameDifferenceDiagram
  )
);

const TemporalDecayDiagram = dynamic(() =>
  import('./Widgets/ShadingMotion/diagrams/MaskDiagrams').then(
    (mod) => mod.TemporalDecayDiagram
  )
);

const BlobBufferDiagram = dynamic(() =>
  import('./Widgets/ShadingMotion/diagrams/BlobBufferDiagram').then(
    (mod) => mod.BlobBufferDiagram
  )
);

const OpticalFlowDiagram = dynamic(() =>
  import('./Widgets/ShadingMotion/diagrams/OpticalFlowDiagram').then(
    (mod) => mod.OpticalFlowDiagram
  )
);

const WagonWheelDiagram = dynamic(() =>
  import('./Widgets/ShadingMotion/diagrams/OrbitDiagrams').then(
    (mod) => mod.WagonWheelDiagram
  )
);

const ObjectSmearDiagram = dynamic(() =>
  import('./Widgets/ShadingMotion/diagrams/OrbitDiagrams').then(
    (mod) => mod.ObjectSmearDiagram
  )
);

const MotionMask = dynamic(() =>
  import('./Widgets/ShadingMotion/MotionMask').then((mod) => mod.MotionMask)
);

const DitheredMotionMaskDemo = dynamic(() =>
  import('./Widgets/ShadingMotion/DitheredMotionMaskDemo').then(
    (mod) => mod.DitheredMotionMaskDemo
  )
);

const BlobTracking = dynamic(() =>
  import('./Widgets/ShadingMotion/BlobTracking').then((mod) => mod.BlobTracking)
);

const DecorativeMotion = dynamic(() =>
  import('./Widgets/ShadingMotion/DecorativeMotion').then(
    (mod) => mod.DecorativeMotion
  )
);

const RefractionDispersionSandpack = dynamic(
  () => import('./Widgets/RefractionDispersionReactThreeFiber/Sandpack')
);

const RenderTargetsSandpack = dynamic(
  () => import('./Widgets/RenderTargetsReactThreeFiber/Sandpack')
);

const CSSCompositionSandpack = dynamic(
  () => import('./Widgets/CSSComposition/Sandpack')
);

const SpringAnimationSandpack = dynamic(
  () => import('./Widgets/SpringAnimation/Sandpack')
);

const ScrollSpySandpack = dynamic(() => import('./Widgets/Scrollspy/Sandpack'));

const GuideToFramerMotionSandpack = dynamic(
  () => import('./Widgets/GuideToFramerMotion/Sandpack')
);

const AdvancedFramerMotionSandpack = dynamic(
  () => import('./Widgets/AdvancedFramerMotion/Sandpack')
);

const RaymarchingSandpack = dynamic(
  () => import('./Widgets/Raymarching/Sandpack')
);

const CausticsSandpack = dynamic(() => import('./Widgets/Caustics/Sandpack'));

const MoebiusSandpack = dynamic(() => import('./Widgets/Moebius/Sandpack'));

const RetroSandpack = dynamic(() => import('./Widgets/Retro/Sandpack'));

const KuwaharaSandpack = dynamic(
  () => import('./Widgets/PainterlyShaders/Sandpack')
);

const PostProcessingSandpack = dynamic(
  () => import('./Widgets/PostProcessing/Sandpack')
);

const VolumetricLightingSandpack = dynamic(
  () => import('./Widgets/VolumetricLighting/Sandpack')
);

const SimpleCompute = dynamic(
  () => import('./Widgets/TSLWebGPU/SimpleCompute')
);

const EffectCompute = dynamic(
  () => import('./Widgets/TSLWebGPU/EffectCompute')
);

const ParticleCompute = dynamic(
  () => import('./Widgets/TSLWebGPU/ParticleCompute')
);

const TSLWebGPUSandpack = dynamic(() => import('./Widgets/TSLWebGPU/Sandpack'));

const GlobalIlluminationSandpack = dynamic(
  () => import('./Widgets/GlobalIllumination/Sandpack')
);

const HalftoneSandpack = dynamic(() => import('./Widgets/Halftone/Sandpack'));

const AtmosphericScatteringSandpack = dynamic(
  () => import('./Widgets/AtmosphericScattering/Sandpack')
);

const ShadingMotionSandpack = dynamic(
  () => import('./Widgets/ShadingMotion/Sandpack')
);

const Slideshow = dynamic(() => import('../Slideshow'));

const customComponents = {
  AnimationTypes,
  ClipboardAnimationDetails,
  HSLAShowcase,
  Orchestration,
  PaletteGenerator,
  ThemePicker,
  Card,
  CardBody: Card.Body,
  ScrollSpyWidget,
  SEOStats,
  SpringPhysics,
  HighlightSection,
  FramerMotionPropagation,
  FramerMotionAnimatePresence,
  FramerMotionAnimationLayout,
  OpenAIPlayground,
  SDFShapes,
  CubicBezierVisualizer,
  BezierCurve,
  VaporwaveThreejsDisclaimer,
  FramerMotionLayoutAnimationsBasic,
  FramerMotionDistortions,
  FramerMotionLayoutAnimationsLayoutProp,
  FramerMotionLayoutAnimationsLayoutPosition,
  FramerMotionLayoutAnimationsSharedLayoutAnimationDetails,
  FramerMotionLayoutAnimationsTabsLayoutGroup,
  FramerMotionLayoutAnimationListLayoutGroup,
  FramerMotionAdvanceReorderExample,
  DesignSystemColorTokens,
  DesignSystemMicroInteractionShowcase,
  DesignSystemTextShowcase,
  DesignSystemFlexGridShowcase,
  FragmentShaderVisualizer,
  AttributesVisualizer,
  RGBShiftVisualizer,
  ColorChannelSummary,
  CosineSimilarity,
  Formatting,
  DemoSearch,
  DemoButton,
  RaymarchingDiagram,
  BlinnPhongDiagram,
  LightBounceDiagram,
  HemisphereSamplingDiagram,
  ProbeDiagram,
  ReflectionDiagram,
  ImageAccumulation,
  ImageHysteresis,
  RaymarchingVisualizer,
  VolumetricRaymarchingVisualizer,
  BeforeAfterImage,
  SobelVisualizer,
  ShadingVisualizer,
  DitheringVisualizer,
  QuantizationVisualizer,
  KuwaharaVisualizer,
  KernelVisualizer,
  PixelizationVisualizer,
  ThresholdVisualizer,
  SimpleCompute,
  EffectCompute,
  ParticleCompute,
  GridDotsDemo,
  MoireDemo,
  RingDemo,
  CMYKHalftoneDemo,
  GooeyDemo,
  PatternDemo,
  SimpleGridDemo,
  ColorBlending,
  Reflectance,
  WhiteDots,
  RayleighDensity,
  MieOzoneDensity,
  Lightmarching,
  RaySphereIntersect,
  RaySphereIntersectPlanet,
  Density,
  LightDensity,
  TransmittanceLUT,
  FrameDifferenceDiagram,
  TemporalDecayDiagram,
  BlobBufferDiagram,
  OpticalFlowDiagram,
  WagonWheelDiagram,
  ObjectSmearDiagram,
  MotionMask,
  DitheredMotionMaskDemo,
  BlobTracking,
  DecorativeMotion,
  // Sandpacks
  CSSCompositionSandpack,
  ScrollSpySandpack,
  SpringAnimationSandpack,
  GuideToFramerMotionSandpack,
  AdvancedFramerMotionSandpack,
  FramerMotionToastNotificationSandpack,
  FramerMotionTabsSandpack,
  FramerMotionArrowListSandpack,
  VaporwaveThreejsSandpacks,
  R3FShaderSandpack,
  ParticlesShaderSandpack,
  RefractionDispersionSandpack,
  RenderTargetsSandpack,
  RaymarchingSandpack,
  CausticsSandpack,
  MoebiusSandpack,
  RetroSandpack,
  KuwaharaSandpack,
  PostProcessingSandpack,
  VolumetricLightingSandpack,
  TSLWebGPUSandpack,
  GlobalIlluminationSandpack,
  HalftoneSandpack,
  AtmosphericScatteringSandpack,
  ShadingMotionSandpack,
};

const MDXComponents = {
  // Replace the default anchor tag by the Anchor component with underline set to true: this is the default link
  a: function A(props: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
    return (
      <Anchor external={props.href?.includes('https')} underline {...props} />
    );
  },
  Anchor,
  Button,
  blockquote: Blockquote,
  Callout,
  Details,
  em: EM,
  Fullbleed,
  FootnoteRef,
  FootnotesList,
  h2: H2,
  h3: function H3(props: React.HTMLAttributes<HTMLHeadingElement>) {
    return <Text as="h3" variant="primary" weight="3" {...props} />;
  },
  Image,
  InlineMath,
  code: InlineCode,
  li: List.Item,
  ol: function OL(props: React.OlHTMLAttributes<HTMLOListElement>) {
    return <List variant="ordered" {...props} />;
  },
  p: function P(props: React.HTMLAttributes<HTMLParagraphElement>) {
    return <Text as="p" {...props} />;
  },
  Pill,
  pre: Code,
  strong: Strong,
  ul: function UL(props: React.HTMLAttributes<HTMLUListElement>) {
    return <List variant="unordered" {...props} />;
  },
  Slideshow,
  SupportCallout,
  VideoPlayer,
  ...customComponents,
};

export default MDXComponents;
