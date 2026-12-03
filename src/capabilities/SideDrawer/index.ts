// The side drawer: the design system's Drawer with the app's one title treatment (large title, muted subtitle, close on the right) and a footer that stays fixed at the bottom.
// The implementation sits with the primitives (components/primitives/SideDrawer.tsx) so the domain components can use it without reaching up into capabilities; this barrel is how journeys import it.
export { SideDrawer as Drawer, SideDrawer, drawerHeadingOf } from '../../components/primitives/SideDrawer';
