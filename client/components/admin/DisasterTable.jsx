"use client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import { Button } from "../../components/ui/button";

export default function DisasterTable({ disasters, onEdit, onDelete }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Description</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {disasters.map((disaster) => (
          <TableRow key={disaster.id}>
            <TableCell>{disaster.name}</TableCell>
            <TableCell>{disaster.description}</TableCell>
            <TableCell>
              <Button onClick={() => onEdit(disaster)} className="mr-2">
                Edit
              </Button>
              <Button onClick={() => onDelete(disaster.id)} variant="destructive">
                Delete
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
