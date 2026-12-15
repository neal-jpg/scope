import { betaSignupUrl } from './beta';
import { ScopeMark } from '../../src/Appearance';

function MacFeature({feature = 'This feature'}: {feature?: string}) {
  return <section className="demo-mac-feature"><ScopeMark className="demo-feature-mark"/><h2>{feature} is in the Mac beta.</h2><p>Explore projects, tasks, notes, canvas, time tracking, and the Graph here. AI processing, live recording, and service connections are Mac app features. Scope is in beta and is Mac only.</p><a href={betaSignupUrl} target="_blank" rel="noopener noreferrer">Sign up for the beta</a></section>;
}
export const AIConfiguration = () => <MacFeature feature="AI processing" />;
export const IntelligenceWorkspace = () => <MacFeature feature="Ask Scope" />;
export const MeetingIntelligence = () => <MacFeature feature="Meeting AI" />;
export const FloatingAskScope = () => null;
export const AppleIntegrations = () => <MacFeature feature="Apple connections" />;
export const GmailIntegrations = () => <MacFeature feature="Gmail" />;
export const SlackConnections = () => <MacFeature feature="Slack" />;
export const AudioSettings = () => <MacFeature feature="Audio recording" />;
