// Import your custom property entries.
// The entry is a text input field with logic attached to create,
// update and delete the "spell" property.
import {ParameterListProps} from './entries/ParameterProps';

import { is } from 'bpmn-js/lib/util/ModelUtil';
import { ListGroup } from '@bpmn-io/properties-panel';

const LOW_PRIORITY = 500;


/**
 * A provider with a `#getGroups(element)` method
 * that exposes groups for a diagram element.
 *
 * @param {PropertiesPanel} propertiesPanel
 * @param {Function} translate
 */
export default function FunctionPropertiesProvider(propertiesPanel, injector, translate) {

  // API ////////

  /**
   * Return the groups provided for the given element.
   *
   * @param {DiagramElement} element
   *
   * @return {(Object[]) => (Object[])} groups middleware
   */
  this.getGroups = function(element) {

    /**
     * We return a middleware that modifies
     * the existing groups.
     *
     * @param {Object[]} groups
     *
     * @return {Object[]} modified groups
     */
    return function(groups) {

      // Add the "magic" group
      if (is(element, 'bpmn:ServiceTask')) {
        groups.push(createParameterGroup(element, injector, translate));
      }

      return groups;
    };
  };


  // registration ////////

  // Register our custom magic properties provider.
  // Use a lower priority to ensure it is loaded after
  // the basic BPMN properties.
  propertiesPanel.registerProvider(LOW_PRIORITY, this);
}

FunctionPropertiesProvider.$inject = [ 'propertiesPanel', 'injector', 'translate' ];

// Create the custom magic group
function createParameterGroup(element, injector, translate) {

  // create a group called "Magic properties".
  const group = {
    label: translate("Parameter"),
    id: 'parameter',
    label: translate('Function parameter'),
    component: ListGroup,
    shouldOpen: true,
    ...ParameterListProps({element, injector})
  };

  return group;
}