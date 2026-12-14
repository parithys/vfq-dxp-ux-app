// Mobile Postpaid Activation, standalone. Mounts the application's own frame (sign-in gate, sidebar, header, toasts) around the page the hash route names; every page and rule is the application's.
import './seed';
import './shims/location';
import { installFetch } from './shims/data';
installFetch();

import { mount } from './shims/mount';

mount();
