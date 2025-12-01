import { html } from 'htm/preact';

import { TextFieldEntry, isTextFieldEntryEdited, ToggleSwitchEntry } from '@bpmn-io/properties-panel';
import { useService } from 'bpmn-js-properties-panel';
import { getBusinessObject, is } from 'bpmn-js/lib/util/ModelUtil';

export function ParameterListProps(props) {
  const { element, injector } = props;
  const businessObject = getBusinessObject(element);
  const parameters = getExtensionElementList(businessObject, 'func:Parameter')
  const bpmnFactory = injector.get('bpmnFactory');
  const commandStack = injector.get('commandStack');

  const parameterItems = parameters.map((parameter, index) => {
    const id = element.id + 'parameter' + index;
    const parameterLabel = parameter.name;

    return {
      id, 
      label: parameterLabel,
      entries: ParameterProps({id, element, index, injector, parameter}),
      autoFocusEntry: id + '-name',
      remove: removeFactory({commandStack, element, parameter})
    }
  })

  return {
    items: parameterItems,
    add: addFactory({element, bpmnFactory, commandStack})
  }
}

function getExtensionElementList(businessObject, type) {
  const extensionElements = businessObject.get('extensionElements');

  if (!extensionElements) {
    return [];
  }

  const values = extensionElements.get('values');

  if(!values || !values.length) {
    return [];
  }

  if (type) {
    return values.filter(value => is(value, type))
  }

  return values;
}

function removeFactory({commandStack, element, parameter}) {
  return function(event) {
    event.stopPropagation();
    const businessObject = getBusinessObject(element);
    let extensionElements = businessObject.get('extensionElements');
    if (!extensionElements){
      return;
    }

    const parameters = [];
    const extensionElementItems = extensionElements.get('values');
    for( let extensionElementItem of extensionElementItems) {
      if(is(extensionElementItem, 'func:Parameter') && extensionElementItem.name === parameter.name) {
        continue
      }
      parameters.push(extensionElementItem);
    }

    commandStack.execute('element.updateModdleProperties', {
      element,
      moddleElement: extensionElements,
      properties: {
        values: parameters
      }
    })
  }
}

function addFactory({ element, bpmnFactory, commandStack}) {
  return function(event) {
    event.stopPropagation();

    const commands = [];

    const businessObject = getBusinessObject(element);

    let extensionElements = businessObject.get('extensionElements');

    if (!extensionElements) {
      extensionElements = createElement(
        'bpmn:ExtensionElements',
        { values: [] },
        businessObject,
        bpmnFactory
      )

      commands.push({
        cmd: "element.updateModdleProperties",
        context: {
          element,
          moddleElement: businessObject,
          properties: {
            extensionElements
          }
        }
      })
    }

    const newParameter = createElement(
      'func:Parameter',
      {
        name: "parameter",
        type: '',
        isArray: false,
        isRequired: false
      },
      extensionElements,
      bpmnFactory
    )

    commands.push({
      cmd: "element.updateModdleProperties",
      context: {
        element,
        moddleElement: extensionElements,
        properties: {
          values: [ ...extensionElements.get('values'), newParameter]
        }
      }
    })

    commandStack.execute('properties-panel.multi-command-executor', commands);
  }
}

function createElement(type, properties, parent, bpmnFactory){
  const element = bpmnFactory.create(type, properties);

  if (parent) {
    element.$parent = parent;
  }
  return element;
}

function ParameterProps(props) {
  const {id, element, index, injector, parameter} = props;
  return [
    {
      id: id + '-name',
      element,
      component: ParameterNameProp,
      isEdited: isTextFieldEntryEdited,
      parameter
    },
    {
      id: id + '-type',
      element,
      component: ParameterTypeProp,
      isEdited: isTextFieldEntryEdited,
      parameter
    },
    {
      id: id + '-isArray',
      element,
      component: ParameterArrayProp,
      parameter
    },
    {
      id: id + '-isRequired',
      element,
      component: ParameterRequiredProp,
      parameter
    }
  ];
}

function ParameterNameProp(props) {
  const { element, id, parameter } = props;

  const commandStack = useService('commandStack');
  const translate = useService('translate');
  const debounce = useService('debounceInput');
  const getValue = () => {
    return parameter.name || '';
  };

  const setValue = value => {
    commandStack.execute('element.updateModdleProperties', {
      element,
      moddleElement: parameter,
      properties: {
        name: value
      }
    });
  };

  return html`<${TextFieldEntry}
    id=${ id }
    element=${ element }
    description=${ translate('Parameter Name') }
    label=${ translate('Name') }
    getValue=${ getValue }
    setValue=${ setValue }
    debounce=${ debounce }
  />`;
}


function ParameterTypeProp(props) {
  const { element, id, parameter } = props;

  const commandStack = useService('commandStack');
  const translate = useService('translate');
  const debounce = useService('debounceInput');

  const getValue = () => {
    return parameter.type || '';
  };

  const setValue = value => {
    commandStack.execute('element.updateModdleProperties', {
      element,
      moddleElement: parameter,
      properties: {
        type: value
      }
    });
  };

  return html`<${TextFieldEntry}
    id=${ id }
    element=${ element }
    description=${ translate('Parameter Type') }
    label=${ translate('Type') }
    getValue=${ getValue }
    setValue=${ setValue }
    debounce=${ debounce }
  />`;
}

function ParameterArrayProp(props) {
  const { element, id, parameter } = props;

  const commandStack = useService('commandStack');
  const translate = useService('translate');

  const getValue = () => {
    return parameter.isArray || false;
  };

  const setValue = value => {
    commandStack.execute('element.updateModdleProperties', {
      element,
      moddleElement: parameter,
      properties: {
        isArray: value
      }
    });
  };

  return html`<${ToggleSwitchEntry}
    id=${ id }
    element=${ element }
    description=${ translate('Parameter isArray') }
    label=${ translate('isArray') }
    getValue=${ getValue }
    setValue=${ setValue }
  />`;
}


function ParameterRequiredProp(props) {
  const { element, id, parameter } = props;

  const commandStack = useService('commandStack');
  const translate = useService('translate');

  const getValue = () => {
    return parameter.isRequired || false;
  };

  const setValue = value => {
    commandStack.execute('element.updateModdleProperties', {
      element,
      moddleElement: parameter,
      properties: {
        isRequired: value
      }
    });
  };

  return html`<${ToggleSwitchEntry}
    id=${ id }
    element=${ element }
    description=${ translate('Parameter isRequired') }
    label=${ translate('isRequired') }
    getValue=${ getValue }
    setValue=${ setValue }
  />`;
}