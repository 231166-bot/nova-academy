import React, {useState} from 'react';
import {Link, NavLink, useNavigate} from 'react-router-dom';
import {money, nextId} from '../data/mockData';
export default function Stat({label,value}){return <div className="stat"><span>{label}</span><strong>{value}</strong></div>}
