// Mobile Prepaid Activation, standalone: the application's New Prepaid journey (SCR-190, /mobile-prepaid/new-prepaid) in its own frame. See ../mobile-postpaid-activation for the host.
import './seed';
import '../mobile-postpaid-activation/shims/location';
import { installFetch } from '../mobile-postpaid-activation/shims/data';
installFetch();

import { mount } from '../mobile-postpaid-activation/shims/mount';

mount();
