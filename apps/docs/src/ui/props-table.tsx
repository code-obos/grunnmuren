import { stegaClean } from '@sanity/client/stega';
import type { PropItem } from 'react-docgen-typescript';

import * as props from '@/component-props';

import { AnchorHeading } from './anchor-heading';
import { Table, TableBody, TableCell, TableHead, TableRow } from './table';

interface PropsTableProps {
  componentName: keyof typeof props;
}

export const PropsTable = ({ componentName }: PropsTableProps) => {
  const cleanedComponentName = stegaClean(componentName);
  // The component name comes from Sanity, so the lookup has to be dynamic
  // oxlint-disable-next-line import/namespace
  const componentEntry = props[cleanedComponentName];

  if (!componentEntry) {
    return null;
  }

  const headingId = `${String(cleanedComponentName).toLowerCase()}-props`;

  const componentProps = Object.values(componentEntry.props);

  const groupedProps = Object.groupBy(componentProps, (prop: PropItem) => {
    switch (true) {
      case prop.name.startsWith('on'):
        return 'Events';
      case prop.name.startsWith('aria-'):
      // If the id prop comes from DOMProps, we know it's not required/neccesary for the component, so we group it under 'Accessibility'
      case prop.name === 'id' && prop.parent?.name === 'DOMProps':
      case prop.name === 'role':
        return 'Accessibility';
      case prop.name === 'style':
      case prop.name === 'className':
        return 'Styles';
      case prop.parent?.name === 'LinkDOMProps':
        return 'Links';
      default:
        return 'Props';
    }
  });

  return (
    <div className="overflow-x-auto">
      <AnchorHeading className="heading-s my-2" level={2} id={headingId}>
        {cleanedComponentName}
      </AnchorHeading>
      <Table className="mb-8 w-full text-sm" aria-describedby={headingId}>
        <TableHead>
          <TableRow>
            <TableCell>Prop</TableCell>
            <TableCell>Description</TableCell>
            <TableCell>Default</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <PropRows props={groupedProps.Props} />
          <PropRows props={groupedProps.Events} heading="Events" />
          <PropRows props={groupedProps.Links} heading="Links" />
          <PropRows props={groupedProps.Styles} heading="Styles" />
          <PropRows props={groupedProps.Accessibility} heading="Accessibility" />
        </TableBody>
      </Table>
    </div>
  );
};

const PropRows = ({ props, heading }: { props?: Array<PropItem>; heading?: string }) => {
  if (!props) {
    return null;
  }

  return (
    <>
      {heading && (
        <TableRow>
          <th colSpan={3} className="text-left font-semibold">
            {heading}
          </th>
        </TableRow>
      )}
      {props.map((prop) => (
        <TableRow key={prop.name}>
          <TableCell className="italic">
            <code className="font-mono">
              {prop.name}
              {prop.required ? '' : '?'}
            </code>
          </TableCell>
          {/** biome-ignore lint/security/noDangerouslySetInnerHtml: we consider the prop description safe */}
          <TableCell dangerouslySetInnerHTML={{ __html: prop.description }} />
          <TableCell>{prop.defaultValue?.value ?? '-'}</TableCell>
        </TableRow>
      ))}
    </>
  );
};
